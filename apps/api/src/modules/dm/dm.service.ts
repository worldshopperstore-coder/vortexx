import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const MESSAGE_SELECT = {
  id: true, content: true, createdAt: true, editedAt: true,
  author: { select: { id: true, username: true, displayName: true, tag: true, avatarKey: true } },
  attachments: true,
};

@Injectable()
export class DmService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateDMRoom(userId: string, targetId: string) {
    // Find existing 1-1 DM
    const existing = await this.prisma.dMRoom.findFirst({
      where: {
        type: 'DIRECT',
        members: { every: { userId: { in: [userId, targetId] } } },
      },
      include: { members: { include: { user: { select: { id: true, username: true, displayName: true, avatarKey: true, status: true } } } } },
    });

    if (existing && existing.members.length === 2) return existing;

    return this.prisma.dMRoom.create({
      data: {
        type: 'DIRECT',
        members: { createMany: { data: [{ userId }, { userId: targetId }] } },
      },
      include: { members: { include: { user: { select: { id: true, username: true, displayName: true, avatarKey: true, status: true } } } } },
    });
  }

  async createGroupDM(creatorId: string, memberIds: string[], name?: string) {
    const allMembers = [...new Set([creatorId, ...memberIds])].slice(0, 10); // Max 10 kişi

    return this.prisma.dMRoom.create({
      data: {
        type: 'GROUP',
        name: name ?? null,
        members: { createMany: { data: allMembers.map((userId) => ({ userId })) } },
      },
      include: { members: { include: { user: { select: { id: true, username: true, displayName: true, avatarKey: true } } } } },
    });
  }

  async getDMRooms(userId: string) {
    return this.prisma.dMRoom.findMany({
      where: { members: { some: { userId, isHidden: false } } },
      include: {
        members: {
          where: { isHidden: false },
          include: { user: { select: { id: true, username: true, displayName: true, avatarKey: true, status: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDMMessages(roomId: string, userId: string, limit = 50, before?: string) {
    await this.assertMember(roomId, userId);

    const take = Math.min(limit, 100);
    const msgs = await this.prisma.dMMessage.findMany({
      where: { roomId, ...(before && { id: { lt: before } }) },
      select: MESSAGE_SELECT,
      orderBy: { createdAt: 'desc' },
      take: take + 1,
    });

    const hasMore = msgs.length > take;
    if (hasMore) msgs.pop();

    return { messages: msgs.reverse(), hasMore };
  }

  async sendDMMessage(roomId: string, authorId: string, content: string, files?: Express.Multer.File[]) {
    await this.assertMember(roomId, authorId);

    const message = await this.prisma.dMMessage.create({
      data: { roomId, authorId, content },
      select: MESSAGE_SELECT,
    });

    return message;
  }

  async deleteDMMessage(messageId: string, userId: string) {
    const msg = await this.prisma.dMMessage.findUnique({ where: { id: messageId } });
    if (!msg) throw new NotFoundException('Mesaj bulunamadı');
    if (msg.authorId !== userId) throw new ForbiddenException('Sadece kendi mesajınızı silebilirsiniz');

    await this.prisma.dMMessage.delete({ where: { id: messageId } });
    return { deleted: true };
  }

  async closeDMRoom(roomId: string, userId: string) {
    await this.assertMember(roomId, userId);
    // Soft-close: set leftAt
    await this.prisma.dMRoomMember.updateMany({
      where: { roomId, userId },
      data: { isHidden: true },
    });
    return { closed: true };
  }

  private async assertMember(roomId: string, userId: string) {
    const member = await this.prisma.dMRoomMember.findFirst({
      where: { roomId, userId, isHidden: false },
    });
    if (!member) throw new ForbiddenException('Bu sohbetin üyesi değilsiniz');
    return member;
  }
}
