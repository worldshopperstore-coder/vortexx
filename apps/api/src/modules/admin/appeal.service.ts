import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ModerationActionService } from './moderation-action.service';

@Injectable()
export class AppealService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly modService: ModerationActionService,
  ) {}

  /** User creates an appeal against a moderation action */
  async createAppeal(params: {
    userId: string;
    moderationActionId: string;
    reason: string;
    userStatement?: string;
  }) {
    if (!params.reason?.trim()) {
      throw new BadRequestException('İtiraz sebebi zorunludur');
    }

    const action = await this.prisma.moderationAction.findUnique({
      where: { id: params.moderationActionId },
    });
    if (!action) throw new NotFoundException('Moderasyon aksiyonu bulunamadı');

    // User can only appeal their own actions
    if (action.targetId !== params.userId) {
      throw new ForbiddenException('Yalnızca size uygulanan aksiyonlara itiraz edebilirsiniz');
    }

    // Action must be active
    if (!action.isActive) {
      throw new BadRequestException('Bu aksiyon zaten iptal edilmiş');
    }

    // No duplicate active appeals
    const existing = await this.prisma.appeal.findFirst({
      where: {
        userId: params.userId,
        moderationActionId: params.moderationActionId,
        status: 'PENDING',
      },
    });
    if (existing) {
      throw new BadRequestException('Bu aksiyona zaten bekleyen bir itirazınız var');
    }

    return this.prisma.appeal.create({
      data: {
        userId: params.userId,
        moderationActionId: params.moderationActionId,
        reason: params.reason.trim(),
        userStatement: params.userStatement?.trim() || null,
      },
      include: {
        user: { select: { id: true, username: true, tag: true } },
        moderationAction: { select: { id: true, type: true, reason: true, duration: true, createdAt: true } },
      },
    });
  }

  /** Admin reviews (approves/denies) an appeal */
  async reviewAppeal(params: {
    appealId: string;
    reviewerId: string;
    status: 'APPROVED' | 'DENIED';
    reviewNotes?: string;
  }) {
    const appeal = await this.prisma.appeal.findUnique({
      where: { id: params.appealId },
      include: { moderationAction: true },
    });
    if (!appeal) throw new NotFoundException('İtiraz bulunamadı');
    if (appeal.status !== 'PENDING') {
      throw new BadRequestException('Bu itiraz zaten incelenmiş');
    }

    const updated = await this.prisma.appeal.update({
      where: { id: params.appealId },
      data: {
        status: params.status,
        reviewedAt: new Date(),
        reviewedById: params.reviewerId,
        reviewNotes: params.reviewNotes?.trim() || null,
      },
      include: {
        user: { select: { id: true, username: true, tag: true } },
        reviewer: { select: { id: true, username: true, tag: true } },
        moderationAction: { select: { id: true, type: true, reason: true, targetId: true } },
      },
    });

    // If approved, auto-revoke the moderation action
    if (params.status === 'APPROVED' && appeal.moderationAction.isActive) {
      await this.modService.revokeAction(
        appeal.moderationActionId,
        params.reviewerId,
        `İtiraz onaylandı: ${params.reviewNotes || 'Onay'}`,
      );
    }

    return updated;
  }

  /** User withdraws their own appeal */
  async withdrawAppeal(appealId: string, userId: string) {
    const appeal = await this.prisma.appeal.findUnique({ where: { id: appealId } });
    if (!appeal) throw new NotFoundException('İtiraz bulunamadı');
    if (appeal.userId !== userId) throw new ForbiddenException('Bu itiraz size ait değil');
    if (appeal.status !== 'PENDING') throw new BadRequestException('Yalnızca bekleyen itirazlar geri çekilebilir');

    return this.prisma.appeal.update({
      where: { id: appealId },
      data: { status: 'WITHDRAWN' },
    });
  }

  /** List appeals with filters (admin) */
  async getAppeals(params: {
    page?: number;
    limit?: number;
    status?: string;
    userId?: string;
    sortOrder?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status && params.status !== 'all') where.status = params.status;
    if (params.userId) where.userId = params.userId;

    const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [appeals, total] = await Promise.all([
      this.prisma.appeal.findMany({
        where,
        orderBy: { createdAt: sortOrder },
        skip,
        take: limit,
        include: {
          user: { select: { id: true, username: true, tag: true, avatarKey: true } },
          reviewer: { select: { id: true, username: true, tag: true } },
          moderationAction: {
            select: { id: true, type: true, reason: true, duration: true, isActive: true, createdAt: true },
          },
        },
      }),
      this.prisma.appeal.count({ where }),
    ]);

    return {
      appeals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /** Get appeal detail */
  async getAppealDetail(appealId: string) {
    const appeal = await this.prisma.appeal.findUnique({
      where: { id: appealId },
      include: {
        user: { select: { id: true, username: true, tag: true, avatarKey: true, role: true } },
        reviewer: { select: { id: true, username: true, tag: true } },
        moderationAction: {
          select: {
            id: true, type: true, reason: true, duration: true, isActive: true,
            createdAt: true, notes: true,
            actor: { select: { id: true, username: true, tag: true } },
          },
        },
      },
    });
    if (!appeal) throw new NotFoundException('İtiraz bulunamadı');
    return appeal;
  }

  /** Appeal stats */
  async getStats() {
    const [total, pending, approved, denied, withdrawn] = await Promise.all([
      this.prisma.appeal.count(),
      this.prisma.appeal.count({ where: { status: 'PENDING' } }),
      this.prisma.appeal.count({ where: { status: 'APPROVED' } }),
      this.prisma.appeal.count({ where: { status: 'DENIED' } }),
      this.prisma.appeal.count({ where: { status: 'WITHDRAWN' } }),
    ]);
    return { total, pending, approved, denied, withdrawn };
  }
}
