import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LinkModerationService {
  constructor(private readonly prisma: PrismaService) {}

  /* ── Domain Rules ─────────────────────────────────────── */

  async getDomainRules(params: { page?: number; limit?: number; action?: string; search?: string }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.action) where.action = params.action;
    if (params.search) where.domain = { contains: params.search, mode: 'insensitive' };

    const [items, total] = await Promise.all([
      this.prisma.linkDomainRule.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { addedBy: { select: { id: true, username: true, tag: true } } },
      }),
      this.prisma.linkDomainRule.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async addDomainRule(data: { domain: string; action: string; reason?: string }, adminId: string) {
    const domain = data.domain.toLowerCase().trim();
    if (!domain || domain.length < 3) throw new BadRequestException('Geçersiz domain');

    const existing = await this.prisma.linkDomainRule.findUnique({ where: { domain } });
    if (existing) throw new ConflictException('Bu domain zaten kayıtlı');

    return this.prisma.linkDomainRule.create({
      data: {
        domain,
        action: data.action === 'ALLOW' ? 'ALLOW' : 'BLOCK',
        reason: data.reason || null,
        addedById: adminId,
      },
      include: { addedBy: { select: { id: true, username: true, tag: true } } },
    });
  }

  async updateDomainRule(id: string, data: { action?: string; reason?: string }) {
    const rule = await this.prisma.linkDomainRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Kural bulunamadı');

    const update: Record<string, unknown> = {};
    if (data.action) update.action = data.action === 'ALLOW' ? 'ALLOW' : 'BLOCK';
    if (data.reason !== undefined) update.reason = data.reason || null;

    return this.prisma.linkDomainRule.update({
      where: { id },
      data: update,
      include: { addedBy: { select: { id: true, username: true, tag: true } } },
    });
  }

  async deleteDomainRule(id: string) {
    const rule = await this.prisma.linkDomainRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Kural bulunamadı');
    await this.prisma.linkDomainRule.delete({ where: { id } });
    return { deleted: true };
  }

  /* ── Link Reports ─────────────────────────────────────── */

  async getLinkReports(params: { page?: number; limit?: number; status?: string }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (params.status) where.status = params.status;

    const [items, total] = await Promise.all([
      this.prisma.linkReport.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: { select: { id: true, username: true, tag: true } },
          targetUser: { select: { id: true, username: true, tag: true } },
          reviewer: { select: { id: true, username: true, tag: true } },
        },
      }),
      this.prisma.linkReport.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async createLinkReport(data: { targetUserId: string; platform: string; url: string; reason: string }, reporterId: string) {
    if (!data.url || !data.reason) throw new BadRequestException('URL ve sebep gerekli');

    return this.prisma.linkReport.create({
      data: {
        reporterId,
        targetUserId: data.targetUserId,
        platform: data.platform,
        url: data.url,
        reason: data.reason,
      },
    });
  }

  async reviewLinkReport(id: string, data: { status: string; reviewNotes?: string }, reviewerId: string) {
    const report = await this.prisma.linkReport.findUnique({ where: { id } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');
    if (report.status !== 'PENDING') throw new BadRequestException('Bu rapor zaten incelenmiş');

    const status = data.status === 'RESOLVED' ? 'RESOLVED' : 'DISMISSED';

    return this.prisma.linkReport.update({
      where: { id },
      data: {
        status,
        reviewedById: reviewerId,
        reviewNotes: data.reviewNotes || null,
        reviewedAt: new Date(),
      },
      include: {
        reporter: { select: { id: true, username: true, tag: true } },
        targetUser: { select: { id: true, username: true, tag: true } },
        reviewer: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  async getStats() {
    const [totalRules, blockRules, allowRules, pendingReports, resolvedReports, dismissedReports] = await Promise.all([
      this.prisma.linkDomainRule.count(),
      this.prisma.linkDomainRule.count({ where: { action: 'BLOCK' } }),
      this.prisma.linkDomainRule.count({ where: { action: 'ALLOW' } }),
      this.prisma.linkReport.count({ where: { status: 'PENDING' } }),
      this.prisma.linkReport.count({ where: { status: 'RESOLVED' } }),
      this.prisma.linkReport.count({ where: { status: 'DISMISSED' } }),
    ]);

    return {
      rules: { total: totalRules, block: blockRules, allow: allowRules },
      reports: { pending: pendingReports, resolved: resolvedReports, dismissed: dismissedReports },
    };
  }

  /* ── Link Validation (called from updateShowcase) ───── */

  async validateLinks(links: { platform: string; url: string }[]): Promise<{ valid: boolean; blocked: string[] }> {
    if (!links.length) return { valid: true, blocked: [] };

    const blocked: string[] = [];
    const blockRules = await this.prisma.linkDomainRule.findMany({ where: { action: 'BLOCK' } });
    const allowRules = await this.prisma.linkDomainRule.findMany({ where: { action: 'ALLOW' } });

    for (const link of links) {
      try {
        const hostname = new URL(link.url).hostname.toLowerCase();
        // Check if explicitly blocked
        const isBlocked = blockRules.some((r) => hostname === r.domain || hostname.endsWith('.' + r.domain));
        const isAllowed = allowRules.some((r) => hostname === r.domain || hostname.endsWith('.' + r.domain));
        if (isBlocked && !isAllowed) {
          blocked.push(link.url);
        }
      } catch {
        blocked.push(link.url);
      }
    }

    return { valid: blocked.length === 0, blocked };
  }
}
