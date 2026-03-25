import {
  Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const PUBLIC_USER = { id: true, username: true, displayName: true, tag: true, avatarKey: true, status: true };

@Injectable()
export class FriendsService {
  constructor(private readonly prisma: PrismaService) {}

  // ── FRIEND REQUESTS ──────────────────────────────────────
  async sendFriendRequest(senderId: string, receiverUsername: string, receiverTag: string) {
    const receiver = await this.prisma.user.findFirst({
      where: { username: receiverUsername.toLowerCase(), tag: receiverTag },
    });
    if (!receiver) throw new NotFoundException('Kullanıcı bulunamadı');
    if (receiver.id === senderId) throw new BadRequestException('Kendinize arkadaşlık isteği gönderemezsiniz');

    // Block kontrolü
    const block = await this.prisma.block.findFirst({
      where: { OR: [{ blockerId: senderId, blockedId: receiver.id }, { blockerId: receiver.id, blockedId: senderId }] },
    });
    if (block) throw new ForbiddenException('Bu kullanıcıya istek gönderemezsiniz');

    // Zaten arkadaş mı?
    const existing = await this.prisma.friendship.findFirst({
      where: {
        OR: [{ userId: senderId, friendId: receiver.id }, { userId: receiver.id, friendId: senderId }],
      },
    });
    if (existing) throw new ConflictException('Zaten arkadaşsınız');

    // Bekleyen istek var mı?
    const pending = await this.prisma.friendRequest.findFirst({
      where: {
        OR: [
          { requesterId: senderId, receiverId: receiver.id, status: 'PENDING' },
          { requesterId: receiver.id, receiverId: senderId, status: 'PENDING' },
        ],
      },
    });

    if (pending) {
      // Karşı taraf zaten istek göndermişse, otomatik kabul et
      if (pending.requesterId === receiver.id) {
        return this.acceptFriendRequest(pending.id, senderId);
      }
      throw new ConflictException('Zaten bekleyen bir isteğiniz var');
    }

    return this.prisma.friendRequest.create({
      data: { requesterId: senderId, receiverId: receiver.id, status: 'PENDING' },
      include: { receiver: { select: PUBLIC_USER } },
    });
  }

  async acceptFriendRequest(requestId: string, userId: string) {
    const request = await this.prisma.friendRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('İstek bulunamadı');
    if (request.receiverId !== userId) throw new ForbiddenException('Bu isteği kabul etme yetkiniz yok');
    if (request.status !== 'PENDING') throw new BadRequestException('İstek zaten işleme alındı');

    await this.prisma.$transaction([
      this.prisma.friendRequest.update({ where: { id: requestId }, data: { status: 'ACCEPTED' } }),
      this.prisma.friendship.create({ data: { userId: request.requesterId, friendId: request.receiverId } }),
    ]);

    return { message: 'Arkadaşlık isteği kabul edildi' };
  }

  async declineFriendRequest(requestId: string, userId: string) {
    const request = await this.prisma.friendRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('İstek bulunamadı');
    if (request.receiverId !== userId && request.requesterId !== userId) {
      throw new ForbiddenException('Bu isteği reddetme yetkiniz yok');
    }

    await this.prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: 'DECLINED' },
    });

    return { message: 'İstek reddedildi' };
  }

  // ── FRIENDS LIST ─────────────────────────────────────────
  async getFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: { OR: [{ userId }, { friendId: userId }] },
      include: {
        user: { select: PUBLIC_USER },
        friend: { select: PUBLIC_USER },
      },
    });

    return friendships.map((f) => (f.userId === userId ? f.friend : f.user));
  }

  async getPendingRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: { receiverId: userId, status: 'PENDING' },
      include: { requester: { select: PUBLIC_USER } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: { requesterId: userId, status: 'PENDING' },
      include: { receiver: { select: PUBLIC_USER } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async removeFriend(userId: string, friendId: string) {
    const friendship = await this.prisma.friendship.findFirst({
      where: { OR: [{ userId, friendId }, { userId: friendId, friendId: userId }] },
    });
    if (!friendship) throw new NotFoundException('Bu kullanıcı arkadaş listenizde değil');

    await this.prisma.friendship.delete({ where: { id: friendship.id } });
    return { message: 'Arkadaştan çıkarıldı' };
  }

  // ── BLOCKS ──────────────────────────────────────────────
  async blockUser(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) throw new BadRequestException('Kendinizi engelleyemezsiniz');

    const blocked = await this.prisma.user.findUnique({ where: { id: blockedId } });
    if (!blocked) throw new NotFoundException('Kullanıcı bulunamadı');

    // Arkadaşlığı kaldır
    await this.prisma.friendship.deleteMany({
      where: { OR: [{ userId: blockerId, friendId: blockedId }, { userId: blockedId, friendId: blockerId }] },
    });

    // Bekleyen istekleri kaldır
    await this.prisma.friendRequest.deleteMany({
      where: {
        OR: [
          { requesterId: blockerId, receiverId: blockedId },
          { requesterId: blockedId, receiverId: blockerId },
        ],
        status: 'PENDING',
      },
    });

    await this.prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId, blockedId } },
      create: { blockerId, blockedId },
      update: {},
    });

    return { message: 'Kullanıcı engellendi' };
  }

  async unblockUser(blockerId: string, blockedId: string) {
    const block = await this.prisma.block.findUnique({
      where: { blockerId_blockedId: { blockerId, blockedId } },
    });
    if (!block) throw new NotFoundException('Engel bulunamadı');

    await this.prisma.block.delete({ where: { id: block.id } });
    return { message: 'Engel kaldırıldı' };
  }

  async getBlockedUsers(userId: string) {
    return this.prisma.block.findMany({
      where: { blockerId: userId },
      include: { blocked: { select: PUBLIC_USER } },
    });
  }
}
