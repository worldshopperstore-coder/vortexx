import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from './audit-log.service';

@Injectable()
export class ContentModerationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async searchMessages(params: {
    page?: number;
    limit?: number;
    authorId?: string;
    channelId?: string;
    serverId?: string;
    query?: string;
    hasAttachment?: boolean;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.authorId) where.authorId = params.authorId;
    if (params.channelId) where.channelId = params.channelId;
    if (params.serverId) {
      where.channel = { serverId: params.serverId };
    }
    if (params.query) {
      where.content = { contains: params.query, mode: 'insensitive' };
    }
    if (params.hasAttachment) {
      where.attachments = { some: {} };
    }

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          channelId: true,
          content: true,
          type: true,
          createdAt: true,
          isPinned: true,
          author: {
            select: { id: true, username: true, tag: true, avatarKey: true },
          },
          channel: {
            select: { id: true, name: true, serverId: true },
          },
          attachments: { select: { id: true, filename: true, contentType: true } },
          _count: { select: { reactions: true } },
        },
      }),
      this.prisma.message.count({ where }),
    ]);

    return {
      messages,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async deleteMessage(messageId: string, actorId: string, reason?: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: { select: { serverId: true } } },
    });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');

    await this.prisma.message.delete({ where: { id: messageId } });

    if (message.channel?.serverId) {
      await this.auditLog.createAuditLog({
        serverId: message.channel.serverId,
        actorId,
        action: 'MESSAGE_DELETE',
        targetId: messageId,
        targetType: 'Message',
        reason,
      });
    }

    return { deleted: true, messageId };
  }

  async bulkDeleteMessages(
    messageIds: string[],
    actorId: string,
    reason?: string,
  ) {
    const ids = messageIds.slice(0, 100);
    const messages = await this.prisma.message.findMany({
      where: { id: { in: ids } },
      select: { id: true, channel: { select: { serverId: true } } },
    });

    if (messages.length === 0) throw new NotFoundException('Mesaj bulunamadı');

    await this.prisma.message.deleteMany({ where: { id: { in: ids } } });

    const serverIds = new Set(
      messages.map((m) => m.channel?.serverId).filter(Boolean) as string[],
    );
    for (const serverId of serverIds) {
      await this.auditLog.createAuditLog({
        serverId,
        actorId,
        action: 'MESSAGE_BULK_DELETE',
        reason,
        changes: { count: messages.length, messageIds: ids },
      });
    }

    return { deleted: messages.length };
  }

  async purgeUserMessages(
    userId: string,
    actorId: string,
    serverId?: string,
    reason?: string,
  ) {
    const where: Record<string, unknown> = { authorId: userId };
    if (serverId) {
      where.channel = { serverId };
    }

    const count = await this.prisma.message.count({ where });
    await this.prisma.message.deleteMany({ where });

    if (serverId) {
      await this.auditLog.createAuditLog({
        serverId,
        actorId,
        action: 'MESSAGE_BULK_DELETE',
        targetId: userId,
        targetType: 'User',
        reason: reason ?? `Kullanıcının tüm mesajları silindi`,
        changes: { purgedCount: count },
      });
    }

    return { deleted: count, userId };
  }
}
