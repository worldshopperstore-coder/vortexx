import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const PARTICIPANT_SELECT = {
  userId: true,
  isMuted: true,
  isDeafened: true,
  isStreaming: true,
  isVideoOn: true,
  joinedAt: true,
  user: {
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      status: true,
    },
  },
};

@Injectable()
export class VoiceService {
  constructor(private readonly prisma: PrismaService) {}

  /** Kanaldaki aktif katılımcıları getir */
  async getChannelParticipants(channelId: string) {
    return this.prisma.voiceRoomPresence.findMany({
      where: { channelId, leftAt: null },
      select: PARTICIPANT_SELECT,
      orderBy: { joinedAt: 'asc' },
    });
  }

  /** Kullanıcının aktif ses durumunu getir */
  async getUserVoiceState(userId: string) {
    const presence = await this.prisma.voiceRoomPresence.findFirst({
      where: { userId, leftAt: null },
      select: {
        channelId: true,
        isMuted: true,
        isDeafened: true,
        isStreaming: true,
        isVideoOn: true,
        joinedAt: true,
        channel: {
          select: {
            id: true,
            name: true,
            serverId: true,
          },
        },
      },
    });
    return presence;
  }

  /** Sunucudaki tüm ses kanallarının katılımcılarını getir */
  async getServerVoiceStates(serverId: string) {
    const presences = await this.prisma.voiceRoomPresence.findMany({
      where: {
        leftAt: null,
        channel: { serverId },
      },
      select: {
        channelId: true,
        ...PARTICIPANT_SELECT,
      },
      orderBy: { joinedAt: 'asc' },
    });

    // channelId bazında gruplama
    const grouped: Record<string, typeof presences> = {};
    for (const p of presences) {
      if (!grouped[p.channelId]) grouped[p.channelId] = [];
      grouped[p.channelId].push(p);
    }
    return grouped;
  }

  /** DB'de presence kaydını oluştur / güncelle (join) */
  async upsertPresence(channelId: string, userId: string) {
    return this.prisma.voiceRoomPresence.upsert({
      where: { userId_channelId: { channelId, userId } },
      create: { channelId, userId },
      update: { leftAt: null, joinedAt: new Date(), isMuted: false, isDeafened: false, isStreaming: false, isVideoOn: false },
    });
  }

  /** DB'de presence kaydını kapat (leave) */
  async markLeft(channelId: string, userId: string) {
    await this.prisma.voiceRoomPresence.updateMany({
      where: { channelId, userId, leftAt: null },
      data: { leftAt: new Date() },
    });
  }

  /** DB'de ses durumunu güncelle */
  async updateVoiceState(
    channelId: string,
    userId: string,
    data: { isMuted?: boolean; isDeafened?: boolean; isStreaming?: boolean; isVideoOn?: boolean },
  ) {
    await this.prisma.voiceRoomPresence.updateMany({
      where: { channelId, userId, leftAt: null },
      data,
    });
  }
}
