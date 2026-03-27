import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChannelsService } from '../channels/channels.service';
import { StorageService } from '../storage/storage.service';
import { LevelsService } from '../levels/levels.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateMessageDto, UpdateMessageDto } from './dto/message.dto';

const MESSAGE_SELECT = {
  id: true, channelId: true, content: true, type: true, editedAt: true, createdAt: true, isPinned: true,
  author: { select: { id: true, username: true, displayName: true, tag: true, avatarKey: true, premiumTier: true, badges: true, isVerified: true, level: true } },
  attachments: true,
  reactions: true,
  replyTo: {
    select: {
      id: true, content: true,
      author: { select: { id: true, username: true, displayName: true } },
    },
  },
};

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly channelsService: ChannelsService,
    private readonly storage: StorageService,
    private readonly levelsService: LevelsService,
    private readonly realtime: RealtimeGateway,
    private readonly notifications: NotificationsService,
  ) {}

  // ── SEND ────────────────────────────────────────────────
  async sendMessage(
    channelId: string,
    authorId: string,
    dto: CreateMessageDto,
    files?: Express.Multer.File[],
  ) {
    await this.channelsService.assertCanRead('', authorId, channelId);

    // Slow mode check
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Kanal bulunamadı');

    if (channel.slowMode > 0) {
      const since = new Date(Date.now() - channel.slowMode * 1000);
      const recent = await this.prisma.message.count({
        where: { channelId, authorId, createdAt: { gt: since } },
      });
      if (recent > 0) throw new BadRequestException(`Yavaş mod aktif. ${channel.slowMode}s bekleyin.`);
    }

    // Upload attachments if any
    const uploadedAttachments: Array<{ storageKey: string; filename: string; size: number; contentType: string }> = [];
    if (files?.length) {
      // Determine max file size from server boost level and user premium tier
      let maxFileSize = 8 * 1024 * 1024; // 8MB default
      if (channel.serverId) {
        const server = await this.prisma.server.findUnique({
          where: { id: channel.serverId },
          select: { boostLevel: true },
        });
        const boostLevels: Record<number, number> = { 0: 8 * 1024 * 1024, 1: 8 * 1024 * 1024, 2: 50 * 1024 * 1024, 3: 100 * 1024 * 1024 };
        maxFileSize = Math.max(maxFileSize, boostLevels[server?.boostLevel ?? 0] ?? maxFileSize);
      }
      // Also check user premium tier
      const user = await this.prisma.user.findUnique({ where: { id: authorId }, select: { premiumTier: true } });
      const tierLimits: Record<string, number> = { NONE: 8 * 1024 * 1024, VORTEX_PLUS: 50 * 1024 * 1024, VORTEX_ULTRA: 500 * 1024 * 1024 };
      maxFileSize = Math.max(maxFileSize, tierLimits[user?.premiumTier ?? 'NONE'] ?? maxFileSize);

      for (const file of files.slice(0, 10)) {
        if (file.size > maxFileSize) {
          throw new BadRequestException(`Dosya boyutu sınırı: ${Math.round(maxFileSize / 1024 / 1024)}MB`);
        }
        const result = await this.storage.uploadMessageAttachment(channelId, file);
        uploadedAttachments.push({
          storageKey: result.key,
          filename: file.originalname,
          size: result.size,
          contentType: result.contentType,
        });
      }
    }

    const message = await this.prisma.message.create({
      data: {
        channelId,
        authorId,
        content: dto.content,
        replyToId: dto.replyToId,
        attachments: uploadedAttachments.length
          ? { createMany: { data: uploadedAttachments } }
          : undefined,
      },
      select: MESSAGE_SELECT,
    });

    // Update channel lastMessageAt
    await this.prisma.channel.update({ where: { id: channelId }, data: { lastMessageAt: new Date() } });

    // Fire-and-forget XP kazanımı
    this.levelsService.grantXp(authorId, 'MESSAGE', channel.serverId ?? undefined).catch(() => {});

    // Socket emission
    this.realtime.emitToChannel(channelId, 'message:create', message);

    // Process mentions — create notifications
    const mentionedIds = this.extractMentions(dto.content, dto.mentionedUserIds);
    if (mentionedIds.length > 0) {
      const authorName = message.author?.username ?? 'Birisi';
      for (const uid of mentionedIds) {
        if (uid === authorId) continue; // Don't notify self
        this.notifications.create(
          uid,
          'MENTION',
          `${authorName} seni etiketledi`,
          dto.content.slice(0, 200),
          `/channels/${channel.serverId}/${channelId}`,
          authorId,
        ).catch(() => {});
      }
    }

    return message;
  }

  // ── GET MESSAGES ─────────────────────────────────────────
  async getMessages(channelId: string, userId: string, limit = 50, before?: string, after?: string) {
    await this.channelsService.assertCanRead('', userId, channelId);

    const take = Math.min(limit, 100);
    const messages = await this.prisma.message.findMany({
      where: {
        channelId,
        ...(before && { createdAt: { lt: new Date(parseInt(before)) } }),
        ...(after && { createdAt: { gt: new Date(parseInt(after)) } }),
      },
      select: MESSAGE_SELECT,
      orderBy: { createdAt: before ? 'desc' : 'asc' },
      take: take + 1,
    });

    const hasMore = messages.length > take;
    if (hasMore) messages.pop();

    return {
      messages: before ? messages.reverse() : messages,
      hasMore,
    };
  }

  // ── EDIT ────────────────────────────────────────────────
  async editMessage(messageId: string, userId: string, dto: UpdateMessageDto) {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');
    if (message.authorId !== userId) throw new ForbiddenException('Sadece kendi mesajınızı düzenleyebilirsiniz');

    const updated = await this.prisma.message.update({
      where: { id: messageId },
      data: { content: dto.content, isEdited: true, editedAt: new Date() },
      select: MESSAGE_SELECT,
    });

    // Socket emission
    this.realtime.emitToChannel(updated.channelId, 'message:update', {
      channelId: updated.channelId,
      messageId: updated.id,
      content: updated.content,
      updatedAt: updated.editedAt,
    });

    return updated;
  }

  // ── DELETE ───────────────────────────────────────────────
  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: { select: { serverId: true } } },
    });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    const isAuthor = message.authorId === userId;
    let canDelete = isAuthor;

    if (!canDelete && message.channel.serverId) {
      const perms = await this.channelsService.computeChannelPermissions(message.channelId, userId);
      canDelete = !!(perms & BigInt('8192')); // MANAGE_MESSAGES
    }

    if (!canDelete) throw new ForbiddenException('Bu mesajı silme yetkiniz yok');

    await this.prisma.message.delete({ where: { id: messageId } });

    // Socket emission
    this.realtime.emitToChannel(message.channelId, 'message:delete', {
      channelId: message.channelId,
      messageId,
    });

    return { deleted: true, messageId };
  }

  // ── REACTIONS ────────────────────────────────────────────
  async addReaction(messageId: string, userId: string, emoji: string) {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    await this.prisma.messageReaction.upsert({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
      create: { messageId, userId, emoji },
      update: {},
    });

    const reactions = await this.getReactions(messageId);

    // Socket emission
    this.realtime.emitToChannel(message.channelId, 'message:reaction:update', {
      channelId: message.channelId,
      messageId,
      reactions,
    });

    return reactions;
  }

  async removeReaction(messageId: string, userId: string, emoji: string) {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    await this.prisma.messageReaction.delete({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
    }).catch(() => null); // ignore if not found

    const reactions = await this.getReactions(messageId);

    // Socket emission
    this.realtime.emitToChannel(message.channelId, 'message:reaction:update', {
      channelId: message.channelId,
      messageId,
      reactions,
    });

    return { removed: true, reactions };
  }

  async getReactions(messageId: string) {
    const reactions = await this.prisma.messageReaction.findMany({ where: { messageId } });
    // Group by emoji
    const grouped: Record<string, { emoji: string; count: number; userIds: string[] }> = {};
    for (const r of reactions) {
      if (!grouped[r.emoji]) grouped[r.emoji] = { emoji: r.emoji, count: 0, userIds: [] };
      grouped[r.emoji].count++;
      grouped[r.emoji].userIds.push(r.userId);
    }
    return Object.values(grouped);
  }

  // ── PINS ───────────────────────────────────────────────
  async pinMessage(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: { select: { serverId: true } } },
    });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    if (message.channel.serverId) {
      const perms = await this.channelsService.computeChannelPermissions(message.channelId, userId);
      if (!(perms & BigInt('16384'))) throw new ForbiddenException('Mesaj sabitleme yetkiniz yok');
    }

    const pinned = await this.prisma.message.update({
      where: { id: messageId },
      data: { isPinned: true },
      select: MESSAGE_SELECT,
    });

    // Socket emission
    this.realtime.emitToChannel(message.channelId, 'message:pin', pinned);

    return { pinned: true };
  }

  async unpinMessage(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: { select: { serverId: true } } },
    });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    if (message.channel.serverId) {
      const perms = await this.channelsService.computeChannelPermissions(message.channelId, userId);
      if (!(perms & BigInt('16384'))) throw new ForbiddenException('Mesaj sabitleme yetkiniz yok');
    }

    await this.prisma.message.update({ where: { id: messageId }, data: { isPinned: false } });

    // Socket emission
    this.realtime.emitToChannel(message.channelId, 'message:unpin', {
      channelId: message.channelId,
      messageId,
    });

    return { unpinned: true };
  }

  async getPinnedMessages(channelId: string, userId: string) {
    await this.channelsService.assertCanRead('', userId, channelId);
    return this.prisma.message.findMany({
      where: { channelId, isPinned: true },
      select: MESSAGE_SELECT,
      orderBy: { createdAt: 'asc' },
    });
  }

  // ── SEARCH ──────────────────────────────────────────────
  async searchMessages(channelId: string, userId: string, query: string, limit = 25) {
    await this.channelsService.assertCanRead('', userId, channelId);

    return this.prisma.message.findMany({
      where: {
        channelId,
        content: { contains: query },
      },
      select: MESSAGE_SELECT,
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 50),
    });
  }

  // ── HELPERS ─────────────────────────────────────────────
  private extractMentions(content: string, explicitIds?: string[]): string[] {
    const ids = new Set<string>(explicitIds ?? []);
    // Parse <@userId> patterns from content
    const regex = /<@([a-z0-9_-]+)>/gi;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(content)) !== null) {
      ids.add(match[1]);
    }
    return [...ids];
  }

}
