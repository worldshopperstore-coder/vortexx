import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const VALID_TYPES = ['AVATAR', 'BANNER', 'SERVER_ICON', 'BIO', 'SOCIAL_LINK', 'IMAGE'];
const VALID_STATUSES = ['PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED'];
const VALID_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

const USER_SELECT = { id: true, username: true, tag: true, avatarKey: true };
const SERVER_SELECT = { id: true, name: true, iconKey: true };

@Injectable()
export class ContentReviewService {
  constructor(private readonly prisma: PrismaService) {}

  async getQueue(params: {
    page?: number; limit?: number;
    status?: string; type?: string; priority?: string;
    assignedToId?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.status && VALID_STATUSES.includes(params.status)) where.status = params.status;
    if (params.type && VALID_TYPES.includes(params.type)) where.type = params.type;
    if (params.priority && VALID_PRIORITIES.includes(params.priority)) where.priority = params.priority;
    if (params.assignedToId) where.assignedToId = params.assignedToId;

    const [items, total] = await Promise.all([
      this.prisma.contentReview.findMany({
        where, skip, take: limit,
        orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        include: {
          targetUser: { select: USER_SELECT },
          targetServer: { select: SERVER_SELECT },
          assignedTo: { select: USER_SELECT },
          reviewer: { select: USER_SELECT },
        },
      }),
      this.prisma.contentReview.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getDetail(id: string) {
    const item = await this.prisma.contentReview.findUnique({
      where: { id },
      include: {
        targetUser: { select: USER_SELECT },
        targetServer: { select: SERVER_SELECT },
        assignedTo: { select: USER_SELECT },
        reviewer: { select: USER_SELECT },
      },
    });
    if (!item) throw new NotFoundException('İçerik inceleme kaydı bulunamadı');
    return item;
  }

  async getStats() {
    const [pending, inReview, approved, rejected, urgent, high, unassigned] = await Promise.all([
      this.prisma.contentReview.count({ where: { status: 'PENDING' } }),
      this.prisma.contentReview.count({ where: { status: 'IN_REVIEW' } }),
      this.prisma.contentReview.count({ where: { status: 'APPROVED' } }),
      this.prisma.contentReview.count({ where: { status: 'REJECTED' } }),
      this.prisma.contentReview.count({ where: { priority: 'URGENT', status: { in: ['PENDING', 'IN_REVIEW'] } } }),
      this.prisma.contentReview.count({ where: { priority: 'HIGH', status: { in: ['PENDING', 'IN_REVIEW'] } } }),
      this.prisma.contentReview.count({ where: { assignedToId: null, status: 'PENDING' } }),
    ]);

    return { pending, inReview, approved, rejected, urgent, high, unassigned };
  }

  async createReview(data: {
    type: string; targetUserId?: string; targetServerId?: string;
    contentUrl?: string; contentText?: string; reportId?: string; priority?: string;
  }) {
    if (!VALID_TYPES.includes(data.type)) throw new BadRequestException('Geçersiz içerik türü');

    return this.prisma.contentReview.create({
      data: {
        type: data.type,
        targetUserId: data.targetUserId || null,
        targetServerId: data.targetServerId || null,
        contentUrl: data.contentUrl || null,
        contentText: data.contentText || null,
        reportId: data.reportId || null,
        priority: data.priority && VALID_PRIORITIES.includes(data.priority) ? data.priority : 'NORMAL',
      },
    });
  }

  async assignReview(id: string, assignedToId: string) {
    const item = await this.prisma.contentReview.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('İçerik inceleme kaydı bulunamadı');

    return this.prisma.contentReview.update({
      where: { id },
      data: { assignedToId, assignedAt: new Date(), status: 'IN_REVIEW' },
      include: { assignedTo: { select: USER_SELECT } },
    });
  }

  async unassignReview(id: string) {
    const item = await this.prisma.contentReview.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('İçerik inceleme kaydı bulunamadı');

    return this.prisma.contentReview.update({
      where: { id },
      data: { assignedToId: null, assignedAt: null, status: 'PENDING' },
    });
  }

  async reviewContent(id: string, data: { status: string; reviewNotes?: string }, reviewerId: string) {
    const item = await this.prisma.contentReview.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('İçerik inceleme kaydı bulunamadı');
    if (item.status === 'APPROVED' || item.status === 'REJECTED') {
      throw new BadRequestException('Bu içerik zaten incelenmiş');
    }

    const status = data.status === 'APPROVED' ? 'APPROVED' : 'REJECTED';

    return this.prisma.contentReview.update({
      where: { id },
      data: {
        status,
        reviewedById: reviewerId,
        reviewNotes: data.reviewNotes || null,
        reviewedAt: new Date(),
      },
      include: {
        targetUser: { select: USER_SELECT },
        targetServer: { select: SERVER_SELECT },
        reviewer: { select: USER_SELECT },
      },
    });
  }

  async updatePriority(id: string, priority: string) {
    if (!VALID_PRIORITIES.includes(priority)) throw new BadRequestException('Geçersiz öncelik');
    const item = await this.prisma.contentReview.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('İçerik inceleme kaydı bulunamadı');

    return this.prisma.contentReview.update({
      where: { id },
      data: { priority },
    });
  }
}
