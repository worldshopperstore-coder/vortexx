import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { CreateThreadDto, UpdateThreadDto, CreateThreadMessageDto } from './dto/thread.dto';

const THREAD_SELECT = {
  id: true,
  channelId: true,
  parentMessageId: true,
  name: true,
  messageCount: true,
  isLocked: true,
  isArchived: true,
  archivedAt: true,
  autoArchiveMins: true,
  createdAt: true,
  creator: {
    select: { id: true, username: true, displayName: true, avatarKey: true },
  },
};

const MESSAGE_SELECT = {
  id: true,
  channelId: true,
  content: true,
  type: true,
  editedAt: true,
  createdAt: true,
  isPinned: true,
  threadId: true,
  author: {
    select: {
      id: true,
      username: true,
      displayName: true,
      tag: true,
      avatarKey: true,
      premiumTier: true,
      badges: true,
      isVerified: true,
      level: true,
    },
  },
  attachments: true,
  reactions: true,
};

@Injectable()
export class ThreadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  // ── CREATE THREAD ──────────────────────────────────────
  async createThread(channelId: string, creatorId: string, dto: CreateThreadDto) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Kanal bulunamadı');

    // If parentMessageId given, verify it exists
    if (dto.parentMessageId) {
      const parentMsg = await this.prisma.message.findUnique({
        where: { id: dto.parentMessageId },
      });
      if (!parentMsg) throw new NotFoundException('Üst mesaj bulunamadı');
      if (parentMsg.channelId !== channelId)
        throw new BadRequestException('Mesaj bu kanala ait değil');
    }

    const thread = await this.prisma.thread.create({
      data: {
        channelId,
        creatorId,
        name: dto.name,
        parentMessageId: dto.parentMessageId,
      },
      select: THREAD_SELECT,
    });

    // If initial content provided, create first message
    if (dto.content) {
      await this.prisma.message.create({
        data: {
          channelId,
          authorId: creatorId,
          content: dto.content,
          threadId: thread.id,
        },
      });
      await this.prisma.thread.update({
        where: { id: thread.id },
        data: { messageCount: 1 },
      });
    }

    this.realtime.emitToChannel(channelId, 'thread:create', thread);
    return thread;
  }

  // ── GET THREADS ────────────────────────────────────────
  async getThreads(channelId: string, includeArchived = false) {
    return this.prisma.thread.findMany({
      where: {
        channelId,
        ...(!includeArchived && { isArchived: false }),
      },
      select: THREAD_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── GET THREAD ─────────────────────────────────────────
  async getThread(threadId: string) {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
      select: THREAD_SELECT,
    });
    if (!thread) throw new NotFoundException('Thread bulunamadı');
    return thread;
  }

  // ── GET THREAD MESSAGES ────────────────────────────────
  async getThreadMessages(threadId: string, limit = 50, before?: string) {
    const thread = await this.prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Thread bulunamadı');

    const take = Math.min(limit, 100);
    const messages = await this.prisma.message.findMany({
      where: {
        threadId,
        ...(before && { createdAt: { lt: new Date(parseInt(before)) } }),
      },
      select: MESSAGE_SELECT,
      orderBy: { createdAt: 'desc' },
      take: take + 1,
    });

    const hasMore = messages.length > take;
    if (hasMore) messages.pop();

    return { messages: messages.reverse(), hasMore };
  }

  // ── SEND THREAD MESSAGE ────────────────────────────────
  async sendThreadMessage(
    threadId: string,
    authorId: string,
    dto: CreateThreadMessageDto,
  ) {
    const thread = await this.prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Thread bulunamadı');
    if (thread.isLocked)
      throw new ForbiddenException('Bu thread kilitli');
    if (thread.isArchived)
      throw new ForbiddenException('Bu thread arşivlenmiş');

    const message = await this.prisma.message.create({
      data: {
        channelId: thread.channelId,
        authorId,
        content: dto.content,
        threadId,
      },
      select: MESSAGE_SELECT,
    });

    // Increment message count
    await this.prisma.thread.update({
      where: { id: threadId },
      data: { messageCount: { increment: 1 } },
    });

    this.realtime.emitToChannel(thread.channelId, 'thread:message:create', {
      threadId,
      message,
    });

    return message;
  }

  // ── UPDATE THREAD ──────────────────────────────────────
  async updateThread(threadId: string, userId: string, dto: UpdateThreadDto) {
    const thread = await this.prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Thread bulunamadı');

    return this.prisma.thread.update({
      where: { id: threadId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.isLocked !== undefined && { isLocked: dto.isLocked }),
        ...(dto.autoArchiveMins !== undefined && { autoArchiveMins: dto.autoArchiveMins }),
      },
      select: THREAD_SELECT,
    });
  }

  // ── ARCHIVE THREAD ─────────────────────────────────────
  async archiveThread(threadId: string, userId: string) {
    const thread = await this.prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Thread bulunamadı');

    const updated = await this.prisma.thread.update({
      where: { id: threadId },
      data: { isArchived: true, archivedAt: new Date() },
      select: THREAD_SELECT,
    });

    this.realtime.emitToChannel(thread.channelId, 'thread:archive', updated);
    return updated;
  }

  // ── DELETE THREAD ──────────────────────────────────────
  async deleteThread(threadId: string, userId: string) {
    const thread = await this.prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException('Thread bulunamadı');

    // Delete all thread messages first
    await this.prisma.message.deleteMany({ where: { threadId } });
    await this.prisma.thread.delete({ where: { id: threadId } });

    this.realtime.emitToChannel(thread.channelId, 'thread:delete', {
      threadId,
      channelId: thread.channelId,
    });

    return { deleted: true };
  }
}
