import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket, MessageBody, WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { VoiceService } from './voice.service';

interface VoiceSocket extends Socket {
  userId: string;
  channelId?: string;
}

interface SignalData {
  targetUserId: string;
  signal: any;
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
  server!: Server;

  private readonly logger = new Logger(VoiceGateway.name);
  // channelId → Map<userId, socketId>
  private readonly voiceRooms = new Map<string, Map<string, string>>();

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly voiceService: VoiceService,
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
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: { id: true, type: true, userLimit: true, serverId: true },
    });
    if (!channel || channel.type !== 'VOICE') return { error: 'Gecersiz ses kanali' };

    // User limit check
    if (channel.userLimit > 0) {
      const currentCount = this.voiceRooms.get(channelId)?.size ?? 0;
      if (currentCount >= channel.userLimit) return { error: 'Ses kanali dolu' };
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
    await this.voiceService.upsertPresence(channelId, client.userId);

    // Get current participants from DB for rich data
    const dbParticipants = await this.voiceService.getChannelParticipants(channelId);

    // Notify existing participants
    client.to(`voice:${channelId}`).emit('voice:user-joined', {
      channelId,
      userId: client.userId,
      participants: dbParticipants.map((p) => p.userId),
    });

    // Broadcast updated voice state to realtime namespace (for sidebar)
    this.emitVoiceStateUpdate(channelId, channel.serverId);

    // Return room state with full participant info for the joiner
    const otherParticipants = dbParticipants.filter((p) => p.userId !== client.userId);
    return {
      joined: channelId,
      participants: otherParticipants.map((p) => p.userId),
      roomState: otherParticipants,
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
    const targetSocketId = this.voiceRooms.get(client.channelId ?? '')?.get(data.targetUserId);
    if (!targetSocketId) return { error: 'Hedef kullanici ses odasinda degil' };

    this.server.to(targetSocketId).emit('voice:signal', {
      fromUserId: client.userId,
      signal: data.signal,
      type: data.type,
    });
  }

  @SubscribeMessage('voice:mute')
  async handleMute(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: { muted?: boolean; deafened?: boolean },
  ) {
    if (!client.channelId) return;

    // Update DB
    await this.voiceService.updateVoiceState(client.channelId, client.userId, {
      isMuted: data.muted,
      isDeafened: data.deafened,
    });

    // Broadcast to room (use consistent event name)
    client.to(`voice:${client.channelId}`).emit('voice:state-changed', {
      userId: client.userId,
      isMuted: data.muted,
      isDeafened: data.deafened,
    });
  }

  @SubscribeMessage('voice:screen-share')
  async handleScreenShare(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: { streaming: boolean },
  ) {
    if (!client.channelId) return;

    await this.voiceService.updateVoiceState(client.channelId, client.userId, {
      isStreaming: data.streaming,
    });

    client.to(`voice:${client.channelId}`).emit('voice:state-changed', {
      userId: client.userId,
      isStreaming: data.streaming,
    });
  }

  @SubscribeMessage('voice:speaking')
  handleSpeaking(
    @ConnectedSocket() client: VoiceSocket,
    @MessageBody() data: { speaking: boolean },
  ) {
    if (!client.channelId) return;
    client.to(`voice:${client.channelId}`).emit('voice:speaking', {
      userId: client.userId,
      speaking: data.speaking,
    });
  }

  // ── PUBLIC API ───────────────────────────────────────────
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
    await this.voiceService.markLeft(channelId, client.userId);

    // Notify room
    this.server.to(`voice:${channelId}`).emit('voice:user-left', {
      channelId,
      userId: client.userId,
    });

    // Update sidebar voice state
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      select: { serverId: true },
    });
    if (channel?.serverId) {
      this.emitVoiceStateUpdate(channelId, channel.serverId);
    }
  }

  /** Sunucu sidebar'ına ses kanalı güncellemesi gönder */
  private async emitVoiceStateUpdate(channelId: string, serverId: string | null) {
    if (!serverId) return;
    const participants = await this.voiceService.getChannelParticipants(channelId);
    // Bu event realtime namespace üzerinden değil, voice namespace üzerinden tüm sunucu üyelerine gider
    this.server.emit('voice:channel-update', {
      channelId,
      serverId,
      participants,
    });
  }
}
