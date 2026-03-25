import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async createAuditLog(data: {
    serverId: string;
    actorId: string;
    action: string;
    targetId?: string;
    targetType?: string;
    reason?: string;
    changes?: Record<string, unknown>;
  }) {
    return this.prisma.auditLog.create({
      data: {
        serverId: data.serverId,
        actorId: data.actorId,
        action: data.action,
        targetId: data.targetId,
        targetType: data.targetType,
        reason: data.reason,
        changes: data.changes ? JSON.stringify(data.changes) : null,
      },
    });
  }

  async getAuditLogs(params: {
    page?: number;
    limit?: number;
    serverId?: string;
    actorId?: string;
    action?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.serverId) where.serverId = params.serverId;
    if (params.actorId) where.actorId = params.actorId;
    if (params.action && params.action !== 'all') where.action = params.action;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          actor: {
            select: { id: true, username: true, tag: true, avatarKey: true },
          },
          server: {
            select: { id: true, name: true, iconKey: true },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
