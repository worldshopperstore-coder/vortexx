// @ts-nocheck
import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket, MessageBody, WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

interface VoiceSocket extends Socket {
  userId: string;
  channelId?: string;
}

interface SignalData {
  targetUserId: string;
  signal: RTCSessionDescriptionInit | RTCIceCandidateInit;
  type: 'offer' | 'answer' | 'ice-candidate';
}

@Injectable()
@WebSocketGateway({
  namespace: '/voice',
  cors: {
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    credentials: true,
  },
  transports: ['websocket'],
})
export class VoiceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(VoiceGateway.name);
  // channelId → Map<userId, socketId>
  private readonly voiceRooms = new Map<string, Map<string, string>>();

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: VoiceSocket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) throw new WsException('Token gerekli');

      const payload = this.jwt.verify<{ sub: string }>(token, {
        secret: this.config.get('JWT_SECRET'),
      });
      client.userId = payload.sub;
      this.logger.debug(`Voice socket connected: ${payload.sub}`);
    } catch {
      client.disconnect(true);
    }
  }

  async handleDisconnect(client: VoiceSocket) {
    if (client.userId && client.channelId) {
      await this.leaveVoiceChannel(client);
    }
  }

  @SubscribeMessage('voice:join')
  async handleJoin(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: { channelId: string },
  ) {
    const { channelId } = data;

    // Validate channel
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel || channel.type !== 'VOICE') return { error: 'Geçersiz ses kanalı' };

    // User limit check
    if (channel.userLimit > 0) {
      const currentCount = this.voiceRooms.get(channelId)?.size ?? 0;
      if (currentCount >= channel.userLimit) return { error: 'Ses kanalı dolu' };
    }

    // Leave current channel if in one
    if (client.channelId && client.channelId !== channelId) {
      await this.leaveVoiceChannel(client);
    }

    // Join new channel socket room
    await client.join(`voice:${channelId}`);
    client.channelId = channelId;

    // Register in rooms map
    if (!this.voiceRooms.has(channelId)) {
      this.voiceRooms.set(channelId, new Map());
    }
    this.voiceRooms.get(channelId)!.set(client.userId, client.id);

    // Persist to DB
    await this.prisma.voiceRoomPresence.upsert({
      where: { channelId_userId: { channelId, userId: client.userId } },
      create: { channelId, userId: client.userId },
      update: { leftAt: null },
    });

    // Get current participants
    const participants = Array.from(this.voiceRooms.get(channelId)!.keys());

    // Notify existing participants
    client.to(`voice:${channelId}`).emit('voice:user-joined', {
      channelId,
      userId: client.userId,
      participants,
    });

    // Send current participants to new joiner
    return {
      joined: channelId,
      participants: participants.filter((id) => id !== client.userId),
    };
  }

  @SubscribeMessage('voice:leave')
  async handleLeave(@ConnectedSocket() client: VoiceSocket) {
    await this.leaveVoiceChannel(client);
    return { left: true };
  }

  @SubscribeMessage('voice:signal')
  handleSignal(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: SignalData,
  ) {
    // Pure relay — never trust client to know target socketId
    const targetSocketId = this.voiceRooms.get(client.channelId ?? '')?.get(data.targetUserId);
    if (!targetSocketId) return { error: 'Hedef kullanıcı ses odasında değil' };

    this.server.to(targetSocketId).emit('voice:signal', {
      fromUserId: client.userId,
      signal: data.signal,
      type: data.type,
    });
  }

  @SubscribeMessage('voice:mute')
  handleMute(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: { muted: boolean; deafened: boolean },
  ) {
    if (!client.channelId) return;
    client.to(`voice:${client.channelId}`).emit('voice:state-changed', {
      userId: client.userId,
      muted: data.muted,
      deafened: data.deafened,
    });
  }

  // ── ADMIN ────────────────────────────────────────────────
  getVoiceChannelParticipants(channelId: string): string[] {
    return Array.from(this.voiceRooms.get(channelId)?.keys() ?? []);
  }

  // ── PRIVATE ─────────────────────────────────────────────
  private async leaveVoiceChannel(client: VoiceSocket) {
    const channelId = client.channelId;
    if (!channelId) return;

    await client.leave(`voice:${channelId}`);

    const room = this.voiceRooms.get(channelId);
    if (room) {
      room.delete(client.userId);
      if (room.size === 0) this.voiceRooms.delete(channelId);
    }

    client.channelId = undefined;

    // Update DB
    await this.prisma.voiceRoomPresence.updateMany({
      where: { channelId, userId: client.userId, leftAt: null },
      data: { leftAt: new Date() },
    });

    // Notify room
    this.server.to(`voice:${channelId}`).emit('voice:user-left', {
      channelId,
      userId: client.userId,
    });
  }
}
