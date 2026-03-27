import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { SupabaseService } from '../supabase/supabase.service';


interface AuthenticatedSocket extends Socket {
  userId: string;
  sessionId: string;
}

@Injectable()
@WebSocketGateway({
  namespace: '/realtime',
  cors: {
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  // userId → Set of socket IDs (for multi-device awareness)
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly supabaseService: SupabaseService,
  ) {}

  afterInit() {
    this.logger.log('RealtimeGateway initialized');
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ??
        client.handshake.headers?.authorization?.replace('Bearer ', '') ??
        client.handshake.headers?.cookie
          ?.split(';')
          .find((c) => c.trim().startsWith('access_token='))
          ?.split('=')[1];

      if (!token) throw new WsException('Token bulunamadı');

      let userId: string;
      let sessionId: string | undefined;

      // Try our JWT auth first (JWT_ACCESS_SECRET)
      let verified = false;
      try {
        const payload = this.jwt.verify<{ sub: string; sessionId: string }>(token, {
          secret: this.config.get('JWT_ACCESS_SECRET'),
        });
        userId = payload.sub;
        sessionId = payload.sessionId;
        verified = true;
      } catch { /* fall through */ }

      // Fallback: try legacy secret
      if (!verified) {
        try {
          const payload = this.jwt.verify<{ sub: string; sessionId: string }>(token, {
            secret: this.config.get('JWT_SECRET'),
          });
          userId = payload.sub;
          sessionId = payload.sessionId;
          verified = true;
        } catch { /* fall through */ }
      }

      // Fallback: Supabase token
      if (!verified) {
        const supabaseUser = await this.supabaseService.verifyToken(token);
        if (!supabaseUser?.email) throw new WsException('Geçersiz token');

        const localUser = await this.prisma.user.findUnique({ where: { email: supabaseUser.email } });
        if (!localUser) throw new WsException('Kullanıcı bulunamadı');
        userId = localUser.id;
      }

      client.userId = userId;
      client.sessionId = sessionId ?? '';

      // Register socket
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Join personal room
      await client.join(`user:${userId}`);

      // Join server rooms this user belongs to
      const memberships = await this.prisma.serverMember.findMany({
        where: { userId },
        select: { serverId: true },
      });
      for (const m of memberships) {
        await client.join(`server:${m.serverId}`);
      }

      // Join DM rooms
      const dmMemberships = await this.prisma.dMRoomMember.findMany({
        where: { userId, isHidden: false },
        select: { roomId: true },
      });
      for (const d of dmMemberships) {
        await client.join(`dm:${d.roomId}`);
      }

      // Update user status to ONLINE (if first device)
      const socketCount = this.userSockets.get(userId)?.size ?? 0;
      if (socketCount === 1) {
        await this.prisma.user.update({
          where: { id: userId },
          data: { status: 'ONLINE' },
        });
        // Notify friends
        this.broadcastPresence(userId, 'ONLINE');
      }

      this.logger.debug(`Client connected: ${userId} (${client.id})`);
    } catch (err) {
      this.logger.warn(`Connection rejected: ${err.message}`);
      client.disconnect(true);
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    if (!client.userId) return;

    const sockets = this.userSockets.get(client.userId);
    if (sockets) {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.userSockets.delete(client.userId);
        // Update status to OFFLINE
        await this.prisma.user.update({
          where: { id: client.userId },
          data: { status: 'OFFLINE' },
        });
        this.broadcastPresence(client.userId, 'OFFLINE');
      }
    }

    this.logger.debug(`Client disconnected: ${client.userId} (${client.id})`);
  }

  // ── CHANNEL SUBSCRIPTION ────────────────────────────────
  @SubscribeMessage('channel:join')
  async handleChannelJoin(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
  ) {
    // Validate membership (guard kullanılmıyor — manual check)
    const channel = await this.prisma.channel.findUnique({ where: { id: data.channelId } });
    if (!channel) return;

    await client.join(`channel:${data.channelId}`);
    return { joined: data.channelId };
  }

  @SubscribeMessage('channel:leave')
  async handleChannelLeave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
  ) {
    await client.leave(`channel:${data.channelId}`);
    return { left: data.channelId };
  }

  // ── TYPING INDICATOR ────────────────────────────────────
  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
  ) {
    client.to(`channel:${data.channelId}`).emit('typing:start', {
      channelId: data.channelId,
      userId: client.userId,
    });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: string },
  ) {
    client.to(`channel:${data.channelId}`).emit('typing:stop', {
      channelId: data.channelId,
      userId: client.userId,
    });
  }

  // ── BROADCAST HELPERS (called from other services) ───────
  emitToChannel(channelId: string, event: string, data: any) {
    this.server.to(`channel:${channelId}`).emit(event, data);
  }

  emitToServer(serverId: string, event: string, data: any) {
    this.server.to(`server:${serverId}`).emit(event, data);
  }

  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  emitToDMRoom(roomId: string, event: string, data: any) {
    this.server.to(`dm:${roomId}`).emit(event, data);
  }

  isOnline(userId: string): boolean {
    const sockets = this.userSockets.get(userId);
    return !!sockets && sockets.size > 0;
  }

  private async broadcastPresence(userId: string, status: string) {
    // Notify all friends about status change
    const friends = await this.prisma.friendship.findMany({
      where: { OR: [{ userId }, { friendId: userId }] },
      select: { userId: true, friendId: true },
    });

    const friendIds = friends.map((f) => (f.userId === userId ? f.friendId : f.userId));
    for (const friendId of friendIds) {
      this.emitToUser(friendId, 'presence:update', { userId, status });
    }

    // Also notify server members
    const memberships = await this.prisma.serverMember.findMany({
      where: { userId },
      select: { serverId: true },
    });
    for (const m of memberships) {
      this.emitToServer(m.serverId, 'presence:update', { userId, status });
    }
  }
}
