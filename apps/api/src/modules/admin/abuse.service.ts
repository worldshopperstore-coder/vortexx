import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const VALID_TYPES = ['SPAM', 'MULTI_ACCOUNT', 'INVITE_ABUSE', 'FAKE_REPORT', 'FAKE_VERIFICATION', 'OTHER'];
const VALID_STATUSES = ['OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'];
const VALID_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const VALID_IP_ACTIONS = ['MONITOR', 'BLOCK'];

const USER_SELECT = { id: true, username: true, tag: true, avatarKey: true };

@Injectable()
export class AbuseService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Incidents ──────────────────────────────────────────────────────────

  async getIncidents(params: {
    page?: number; limit?: number;
    status?: string; type?: string; severity?: string;
    assignedToId?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.status && VALID_STATUSES.includes(params.status)) where.status = params.status;
    if (params.type && VALID_TYPES.includes(params.type)) where.type = params.type;
    if (params.severity && VALID_SEVERITIES.includes(params.severity)) where.severity = params.severity;
    if (params.assignedToId) where.assignedToId = params.assignedToId;

    const [items, total] = await Promise.all([
      this.prisma.abuseIncident.findMany({
        where, skip, take: limit,
        orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
        include: {
          assignedTo: { select: USER_SELECT },
          resolvedBy: { select: USER_SELECT },
        },
      }),
      this.prisma.abuseIncident.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getIncident(id: string) {
    const item = await this.prisma.abuseIncident.findUnique({
      where: { id },
      include: {
        assignedTo: { select: USER_SELECT },
        resolvedBy: { select: USER_SELECT },
      },
    });
    if (!item) throw new NotFoundException('Olay bulunamadı');
    return item;
  }

  async getStats() {
    const [open, investigating, resolved, dismissed, critical, high, unassigned] = await Promise.all([
      this.prisma.abuseIncident.count({ where: { status: 'OPEN' } }),
      this.prisma.abuseIncident.count({ where: { status: 'INVESTIGATING' } }),
      this.prisma.abuseIncident.count({ where: { status: 'RESOLVED' } }),
      this.prisma.abuseIncident.count({ where: { status: 'DISMISSED' } }),
      this.prisma.abuseIncident.count({ where: { severity: 'CRITICAL', status: { in: ['OPEN', 'INVESTIGATING'] } } }),
      this.prisma.abuseIncident.count({ where: { severity: 'HIGH', status: { in: ['OPEN', 'INVESTIGATING'] } } }),
      this.prisma.abuseIncident.count({ where: { assignedToId: null, status: 'OPEN' } }),
    ]);

    const ipBlocked = await this.prisma.iPSecurityRule.count({ where: { action: 'BLOCK' } });
    const ipMonitored = await this.prisma.iPSecurityRule.count({ where: { action: 'MONITOR' } });

    return { open, investigating, resolved, dismissed, critical, high, unassigned, ipBlocked, ipMonitored };
  }

  async createIncident(data: {
    type: string; severity?: string; title: string;
    description?: string; relatedUserIds?: string[]; relatedIPs?: string[];
  }) {
    if (!VALID_TYPES.includes(data.type)) throw new BadRequestException('Geçersiz olay türü');

    return this.prisma.abuseIncident.create({
      data: {
        type: data.type,
        severity: data.severity && VALID_SEVERITIES.includes(data.severity) ? data.severity : 'MEDIUM',
        title: data.title,
        description: data.description || null,
        relatedUserIds: JSON.stringify(data.relatedUserIds ?? []),
        relatedIPs: JSON.stringify(data.relatedIPs ?? []),
      },
    });
  }

  async assignIncident(id: string, assignedToId: string) {
    const item = await this.prisma.abuseIncident.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Olay bulunamadı');

    return this.prisma.abuseIncident.update({
      where: { id },
      data: { assignedToId, assignedAt: new Date(), status: 'INVESTIGATING' },
      include: { assignedTo: { select: USER_SELECT } },
    });
  }

  async resolveIncident(id: string, data: { status: string; resolvedNotes?: string }, resolvedById: string) {
    const item = await this.prisma.abuseIncident.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Olay bulunamadı');
    if (item.status === 'RESOLVED' || item.status === 'DISMISSED') {
      throw new BadRequestException('Bu olay zaten çözülmüş');
    }

    const status = data.status === 'DISMISSED' ? 'DISMISSED' : 'RESOLVED';

    return this.prisma.abuseIncident.update({
      where: { id },
      data: {
        status,
        resolvedById,
        resolvedNotes: data.resolvedNotes || null,
        resolvedAt: new Date(),
      },
      include: {
        assignedTo: { select: USER_SELECT },
        resolvedBy: { select: USER_SELECT },
      },
    });
  }

  async updateSeverity(id: string, severity: string) {
    if (!VALID_SEVERITIES.includes(severity)) throw new BadRequestException('Geçersiz ciddiyet seviyesi');
    const item = await this.prisma.abuseIncident.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Olay bulunamadı');

    return this.prisma.abuseIncident.update({
      where: { id },
      data: { severity },
    });
  }

  // ── IP Security Rules ─────────────────────────────────────────────────

  async getIPRules(params: { page?: number; limit?: number; action?: string; search?: string }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.action && VALID_IP_ACTIONS.includes(params.action)) where.action = params.action;
    if (params.search) where.ipAddress = { contains: params.search };

    const [items, total] = await Promise.all([
      this.prisma.iPSecurityRule.findMany({
        where, skip, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { addedBy: { select: USER_SELECT } },
      }),
      this.prisma.iPSecurityRule.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async addIPRule(data: { ipAddress: string; action: string; reason?: string; expiresAt?: string }, addedById: string) {
    if (!data.ipAddress?.trim()) throw new BadRequestException('IP adresi gerekli');
    if (!VALID_IP_ACTIONS.includes(data.action)) throw new BadRequestException('Geçersiz aksiyon');

    const existing = await this.prisma.iPSecurityRule.findUnique({ where: { ipAddress: data.ipAddress.trim() } });
    if (existing) throw new BadRequestException('Bu IP adresi için zaten bir kural var');

    return this.prisma.iPSecurityRule.create({
      data: {
        ipAddress: data.ipAddress.trim(),
        action: data.action,
        reason: data.reason || null,
        addedById,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
      include: { addedBy: { select: USER_SELECT } },
    });
  }

  async updateIPRule(id: string, data: { action?: string; reason?: string; expiresAt?: string | null }) {
    const item = await this.prisma.iPSecurityRule.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('IP kuralı bulunamadı');

    const updateData: Record<string, unknown> = {};
    if (data.action && VALID_IP_ACTIONS.includes(data.action)) updateData.action = data.action;
    if (data.reason !== undefined) updateData.reason = data.reason || null;
    if (data.expiresAt !== undefined) updateData.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;

    return this.prisma.iPSecurityRule.update({
      where: { id },
      data: updateData,
      include: { addedBy: { select: USER_SELECT } },
    });
  }

  async deleteIPRule(id: string) {
    const item = await this.prisma.iPSecurityRule.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('IP kuralı bulunamadı');
    await this.prisma.iPSecurityRule.delete({ where: { id } });
    return { deleted: true };
  }
}
