import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { StorageService } from '../storage/storage.service';

const MESSAGE_SELECT = {
  id: true, content: true, createdAt: true, editedAt: true, isEdited: true, roomId: true,
  author: { select: { id: true, username: true, displayName: true, tag: true, avatarKey: true } },
  attachments: true,
};

@Injectable()
export class DmService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
    private readonly storage: StorageService,
  ) {}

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

    // Upload attachments
    const uploadedAttachments: Array<{ storageKey: string; filename: string; size: number; contentType: string }> = [];
    if (files?.length) {
      for (const file of files.slice(0, 10)) {
        const result = await this.storage.uploadMessageAttachment(roomId, file);
        uploadedAttachments.push({
          storageKey: result.key,
          filename: file.originalname,
          size: result.size,
          contentType: result.contentType,
        });
      }
    }

    const message = await this.prisma.dMMessage.create({
      data: {
        roomId,
        authorId,
        content,
        attachments: uploadedAttachments.length
          ? { createMany: { data: uploadedAttachments } }
          : undefined,
      },
      select: MESSAGE_SELECT,
    });

    // Socket emission
    this.realtime.emitToDMRoom(roomId, 'dm:message:create', { ...message, roomId });

    // Unhide room for all members
    await this.prisma.dMRoomMember.updateMany({
      where: { roomId, isHidden: true },
      data: { isHidden: false },
    });

    return message;
  }

  // ── EDIT DM MESSAGE ────────────────────────────────────
  async editDMMessage(messageId: string, userId: string, content: string) {
    const msg = await this.prisma.dMMessage.findUnique({ where: { id: messageId } });
    if (!msg) throw new NotFoundException('Mesaj bulunamadı');
    if (msg.authorId !== userId) throw new ForbiddenException('Sadece kendi mesajınızı düzenleyebilirsiniz');

    const updated = await this.prisma.dMMessage.update({
      where: { id: messageId },
      data: { content, isEdited: true, editedAt: new Date() },
      select: MESSAGE_SELECT,
    });

    this.realtime.emitToDMRoom(msg.roomId, 'dm:message:update', {
      roomId: msg.roomId,
      messageId: updated.id,
      content: updated.content,
      updatedAt: updated.editedAt,
    });

    return updated;
  }

  async deleteDMMessage(messageId: string, userId: string) {
    const msg = await this.prisma.dMMessage.findUnique({ where: { id: messageId } });
    if (!msg) throw new NotFoundException('Mesaj bulunamadı');
    if (msg.authorId !== userId) throw new ForbiddenException('Sadece kendi mesajınızı silebilirsiniz');

    await this.prisma.dMMessage.delete({ where: { id: messageId } });

    // Socket emission
    this.realtime.emitToDMRoom(msg.roomId, 'dm:message:delete', { roomId: msg.roomId, messageId });

    return { deleted: true };
  }

  async closeDMRoom(roomId: string, userId: string) {
    await this.assertMember(roomId, userId);
    await this.prisma.dMRoomMember.updateMany({
      where: { roomId, userId },
      data: { isHidden: true },
    });
    return { closed: true };
  }

  // ── GROUP DM MANAGEMENT ────────────────────────────────
  async addGroupMember(roomId: string, userId: string, targetId: string) {
    const room = await this.prisma.dMRoom.findUnique({
      where: { id: roomId },
      include: { members: true },
    });
    if (!room) throw new NotFoundException('Sohbet bulunamadı');
    if (room.type !== 'GROUP') throw new BadRequestException('Sadece grup sohbetlerine üye eklenebilir');

    await this.assertMember(roomId, userId);

    if (room.members.length >= 10) throw new BadRequestException('Grup maksimum 10 kişi olabilir');

    const existing = room.members.find((m) => m.userId === targetId);
    if (existing && !existing.isHidden) throw new BadRequestException('Bu kullanıcı zaten üye');

    if (existing) {
      // Re-show hidden member
      await this.prisma.dMRoomMember.update({
        where: { roomId_userId: { roomId, userId: targetId } },
        data: { isHidden: false },
      });
    } else {
      await this.prisma.dMRoomMember.create({
        data: { roomId, userId: targetId },
      });
    }

    this.realtime.emitToDMRoom(roomId, 'dm:member:add', { roomId, userId: targetId });
    return { added: true };
  }

  async removeGroupMember(roomId: string, userId: string, targetId: string) {
    const room = await this.prisma.dMRoom.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Sohbet bulunamadı');
    if (room.type !== 'GROUP') throw new BadRequestException('Sadece grup sohbetlerinden üye çıkarılabilir');

    await this.assertMember(roomId, userId);

    await this.prisma.dMRoomMember.updateMany({
      where: { roomId, userId: targetId },
      data: { isHidden: true },
    });

    this.realtime.emitToDMRoom(roomId, 'dm:member:remove', { roomId, userId: targetId });
    return { removed: true };
  }

  async updateGroupName(roomId: string, userId: string, name: string) {
    const room = await this.prisma.dMRoom.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Sohbet bulunamadı');
    if (room.type !== 'GROUP') throw new BadRequestException('Sadece grup sohbeti adları değiştirilebilir');

    await this.assertMember(roomId, userId);

    const updated = await this.prisma.dMRoom.update({
      where: { id: roomId },
      data: { name },
    });

    this.realtime.emitToDMRoom(roomId, 'dm:update', updated);
    return updated;
  }

  async leaveGroup(roomId: string, userId: string) {
    const room = await this.prisma.dMRoom.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Sohbet bulunamadı');
    if (room.type !== 'GROUP') throw new BadRequestException('Sadece grup sohbetlerinden ayrılabilirsiniz');

    await this.prisma.dMRoomMember.updateMany({
      where: { roomId, userId },
      data: { isHidden: true },
    });

    this.realtime.emitToDMRoom(roomId, 'dm:member:leave', { roomId, userId });
    return { left: true };
  }

  // ── READ STATUS ────────────────────────────────────────
  async markRead(roomId: string, userId: string) {
    await this.assertMember(roomId, userId);
    await this.prisma.dMRoomMember.update({
      where: { roomId_userId: { roomId, userId } },
      data: { lastReadAt: new Date() },
    });
    return { read: true };
  }

  private async assertMember(roomId: string, userId: string) {
    const member = await this.prisma.dMRoomMember.findFirst({
      where: { roomId, userId, isHidden: false },
    });
    if (!member) throw new ForbiddenException('Bu sohbetin üyesi değilsiniz');
    return member;
  }
}
