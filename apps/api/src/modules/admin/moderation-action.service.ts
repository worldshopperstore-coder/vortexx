import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const VALID_TYPES = ['WARN', 'MUTE', 'TIMEOUT', 'SUSPEND', 'BAN'];

@Injectable()
export class ModerationActionService {
  constructor(private readonly prisma: PrismaService) {}

  /** Apply a moderation action to a user */
  async createAction(params: {
    targetId: string;
    actorId: string;
    type: string;
    reason: string;
    duration?: number | null;
    reportId?: string | null;
    notes?: string | null;
  }) {
    if (!VALID_TYPES.includes(params.type)) {
      throw new BadRequestException('Geçersiz aksiyon tipi: ' + params.type);
    }
    if (!params.reason?.trim()) {
      throw new BadRequestException('Sebep zorunludur');
    }
    if (params.targetId === params.actorId) {
      throw new BadRequestException('Kendinize moderasyon aksiyonu uygulayamazsınız');
    }

    const target = await this.prisma.user.findUnique({ where: { id: params.targetId } });
    if (!target) throw new NotFoundException('Hedef kullanıcı bulunamadı');

    // Check target isn't a higher-ranked admin
    const actorRank = this.getRoleRank(await this.getRole(params.actorId));
    const targetRank = this.getRoleRank(target.role);
    if (targetRank >= actorRank) {
      throw new BadRequestException('Eşit veya daha yüksek yetkili birine aksiyon uygulayamazsınız');
    }

    const expiresAt = params.duration
      ? new Date(Date.now() + params.duration * 60 * 1000)
      : null;

    const action = await this.prisma.moderationAction.create({
      data: {
        targetId: params.targetId,
        actorId: params.actorId,
        type: params.type,
        reason: params.reason.trim(),
        duration: params.duration ?? null,
        expiresAt,
        reportId: params.reportId ?? null,
        notes: params.notes ?? null,
      },
      include: {
        target: { select: { id: true, username: true, tag: true } },
        actor: { select: { id: true, username: true, tag: true } },
      },
    });

    // Apply side effects based on type
    await this.applySideEffects(params.targetId, params.type, expiresAt);

    return action;
  }

  /** Revoke an active moderation action */
  async revokeAction(actionId: string, revokedById: string, revokeReason: string) {
    const action = await this.prisma.moderationAction.findUnique({ where: { id: actionId } });
    if (!action) throw new NotFoundException('Aksiyon bulunamadı');
    if (!action.isActive) throw new BadRequestException('Aksiyon zaten iptal edilmiş');

    const updated = await this.prisma.moderationAction.update({
      where: { id: actionId },
      data: {
        isActive: false,
        revokedAt: new Date(),
        revokedById,
        revokeReason: revokeReason?.trim() || null,
      },
      include: {
        target: { select: { id: true, username: true, tag: true } },
        actor: { select: { id: true, username: true, tag: true } },
      },
    });

    // Reverse side effects
    await this.reverseSideEffects(action.targetId, action.type);

    return updated;
  }

  /** Get moderation actions with filtering (enhanced for history) */
  async getActions(params: {
    page?: number;
    limit?: number;
    targetId?: string;
    actorId?: string;
    type?: string;
    isActive?: string;
    sortBy?: string;
    sortOrder?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.targetId) where.targetId = params.targetId;
    if (params.actorId) where.actorId = params.actorId;
    if (params.type && params.type !== 'all') where.type = params.type;
    if (params.isActive === 'true') where.isActive = true;
    if (params.isActive === 'false') where.isActive = false;

    // Date range filter
    if (params.dateFrom || params.dateTo) {
      where.createdAt = {};
      if (params.dateFrom) where.createdAt.gte = new Date(params.dateFrom);
      if (params.dateTo) where.createdAt.lte = new Date(params.dateTo + 'T23:59:59.999Z');
    }

    // Search in reason/notes
    if (params.search?.trim()) {
      where.OR = [
        { reason: { contains: params.search.trim(), mode: 'insensitive' } },
        { notes: { contains: params.search.trim(), mode: 'insensitive' } },
      ];
    }

    const sortBy = params.sortBy ?? 'createdAt';
    const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [actions, total] = await Promise.all([
      this.prisma.moderationAction.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
        include: {
          target: { select: { id: true, username: true, tag: true, avatarKey: true } },
          actor: { select: { id: true, username: true, tag: true, avatarKey: true } },
        },
      }),
      this.prisma.moderationAction.count({ where }),
    ]);

    return {
      actions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /** Get active actions for a specific user */
  async getUserActions(userId: string) {
    return this.prisma.moderationAction.findMany({
      where: { targetId: userId, isActive: true },
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  /** Get moderation stats */
  async getStats() {
    const [totalActions, activeActions, warns, mutes, timeouts, suspends, bans] =
      await Promise.all([
        this.prisma.moderationAction.count(),
        this.prisma.moderationAction.count({ where: { isActive: true } }),
        this.prisma.moderationAction.count({ where: { type: 'WARN', isActive: true } }),
        this.prisma.moderationAction.count({ where: { type: 'MUTE', isActive: true } }),
        this.prisma.moderationAction.count({ where: { type: 'TIMEOUT', isActive: true } }),
        this.prisma.moderationAction.count({ where: { type: 'SUSPEND', isActive: true } }),
        this.prisma.moderationAction.count({ where: { type: 'BAN', isActive: true } }),
      ]);

    return { totalActions, activeActions, warns, mutes, timeouts, suspends, bans };
  }

  /** Get full moderation history for a user (active + revoked) */
  async getUserHistory(userId: string) {
    const [actions, summary] = await Promise.all([
      this.prisma.moderationAction.findMany({
        where: { targetId: userId },
        orderBy: { createdAt: 'desc' },
        include: {
          actor: { select: { id: true, username: true, tag: true } },
        },
      }),
      this.prisma.moderationAction.groupBy({
        by: ['type'],
        where: { targetId: userId },
        _count: true,
      }),
    ]);

    const activeCount = actions.filter((a) => a.isActive).length;
    const revokedCount = actions.filter((a) => !a.isActive).length;

    const typeCounts: Record<string, number> = {};
    for (const s of summary) typeCounts[s.type] = s._count;

    return {
      actions,
      summary: { total: actions.length, active: activeCount, revoked: revokedCount, byType: typeCounts },
    };
  }

  /** Get single action detail with relations */
  async getActionDetail(actionId: string) {
    const action = await this.prisma.moderationAction.findUnique({
      where: { id: actionId },
      include: {
        target: { select: { id: true, username: true, tag: true, avatarKey: true, role: true, isDisabled: true } },
        actor: { select: { id: true, username: true, tag: true, avatarKey: true, role: true } },
      },
    });
    if (!action) throw new NotFoundException('Aksiyon bulunamadı');
    return action;
  }

  // ── Helpers ──────────────────────────────────────────────────────────

  private async applySideEffects(targetId: string, type: string, expiresAt: Date | null) {
    switch (type) {
      case 'SUSPEND':
      case 'BAN':
        await this.prisma.user.update({
          where: { id: targetId },
          data: { isDisabled: true },
        });
        break;
      // WARN, MUTE, TIMEOUT: tracked in moderation_actions table only.
      // Server-level enforcement reads active actions.
    }
  }

  private async reverseSideEffects(targetId: string, type: string) {
    switch (type) {
      case 'SUSPEND':
      case 'BAN': {
        // Only re-enable if no other active SUSPEND/BAN exists
        const otherActive = await this.prisma.moderationAction.count({
          where: {
            targetId,
            type: { in: ['SUSPEND', 'BAN'] },
            isActive: true,
          },
        });
        if (otherActive === 0) {
          await this.prisma.user.update({
            where: { id: targetId },
            data: { isDisabled: false },
          });
        }
        break;
      }
    }
  }

  private async getRole(userId: string): Promise<string> {
    const u = await this.prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    return u?.role ?? 'USER';
  }

  private getRoleRank(role: string): number {
    const ranks: Record<string, number> = {
      USER: 0, SUPPORT: 1, CONTENT_REVIEWER: 1, FINANCE: 1,
      TRUST_SAFETY: 2, MODERATOR: 3, ADMIN: 4,
    };
    return ranks[role] ?? 0;
  }
}
