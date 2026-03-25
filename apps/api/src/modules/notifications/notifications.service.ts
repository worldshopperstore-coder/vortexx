import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async getNotifications(userId: string, limit = 50) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async markRead(notificationId: string, userId: string) {
    await this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
    return { read: true };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    return { read: true };
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({ where: { userId, read: false } });
    return { count };
  }

  async create(
    userId: string,
    type: string,
    title: string,
    body: string,
    actionUrl?: string,
    actorId?: string,
  ) {
    const notification = await this.prisma.notification.create({
      data: { userId, type, title, body, linkUrl: actionUrl, actorId },
    });

    // Real-time push
    this.realtime.emitToUser(userId, 'notification:new', notification);
    return notification;
  }

  async deleteNotification(notificationId: string, userId: string) {
    await this.prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
  }

  async clearAll(userId: string) {
    await this.prisma.notification.deleteMany({ where: { userId } });
  }
}
