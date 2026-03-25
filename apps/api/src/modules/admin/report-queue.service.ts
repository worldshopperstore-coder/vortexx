import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const VALID_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];
const VALID_STATUSES = ['PENDING', 'IN_REVIEW', 'RESOLVED', 'DISMISSED'];
const QUEUE_TIMEOUT_HOURS = 24;

@Injectable()
export class ReportQueueService {
  constructor(private readonly prisma: PrismaService) {}

  /** Get report queue with filters, sorting, pagination */
  async getQueue(params: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    targetType?: string;
    assignedToId?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.status && params.status !== 'all') {
      where.status = params.status;
    }
    if (params.priority && params.priority !== 'all') {
      where.priority = params.priority;
    }
    if (params.targetType && params.targetType !== 'all') {
      where.targetType = params.targetType;
    }
    if (params.assignedToId) {
      where.assignedToId = params.assignedToId === 'unassigned' ? null : params.assignedToId;
    }

    const orderBy: any = {};
    const sortBy = params.sortBy ?? 'createdAt';
    const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortBy === 'priority') {
      // Custom ordering: URGENT > HIGH > NORMAL > LOW
      orderBy.priority = sortOrder;
    } else {
      orderBy[sortBy] = sortOrder;
    }

    const [reports, total, stats] = await Promise.all([
      this.prisma.report.findMany({
        where,
        orderBy: [orderBy, { createdAt: 'desc' }],
        skip,
        take: limit,
        include: {
          reporter: {
            select: { id: true, username: true, tag: true, avatarKey: true },
          },
          assignedTo: {
            select: { id: true, username: true, tag: true, avatarKey: true },
          },
        },
      }),
      this.prisma.report.count({ where }),
      this.getQueueStats(),
    ]);

    return {
      reports,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      stats,
    };
  }

  /** Queue statistics */
  async getQueueStats() {
    const [pending, inReview, resolved, dismissed, urgent, high, unassigned] =
      await Promise.all([
        this.prisma.report.count({ where: { status: 'PENDING' } }),
        this.prisma.report.count({ where: { status: 'IN_REVIEW' } }),
        this.prisma.report.count({ where: { status: 'RESOLVED' } }),
        this.prisma.report.count({ where: { status: 'DISMISSED' } }),
        this.prisma.report.count({ where: { priority: 'URGENT', status: { in: ['PENDING', 'IN_REVIEW'] } } }),
        this.prisma.report.count({ where: { priority: 'HIGH', status: { in: ['PENDING', 'IN_REVIEW'] } } }),
        this.prisma.report.count({ where: { assignedToId: null, status: 'PENDING' } }),
      ]);

    return { pending, inReview, resolved, dismissed, urgent, high, unassigned };
  }

  /** Assign a report to a moderator */
  async assignReport(reportId: string, assigneeId: string, actorId: string) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    if (report.status === 'RESOLVED' || report.status === 'DISMISSED') {
      throw new BadRequestException('Kapatılmış rapor atanamaz');
    }

    return this.prisma.report.update({
      where: { id: reportId },
      data: {
        assignedToId: assigneeId,
        assignedAt: new Date(),
        status: 'IN_REVIEW',
      },
      include: {
        assignedTo: {
          select: { id: true, username: true, tag: true, avatarKey: true },
        },
      },
    });
  }

  /** Unassign a report */
  async unassignReport(reportId: string) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    return this.prisma.report.update({
      where: { id: reportId },
      data: {
        assignedToId: null,
        assignedAt: null,
        status: 'PENDING',
      },
    });
  }

  /** Update report priority */
  async updatePriority(reportId: string, priority: string) {
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new BadRequestException('Geçersiz öncelik: ' + priority);
    }
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    return this.prisma.report.update({
      where: { id: reportId },
      data: { priority },
    });
  }

  /** Resolve or dismiss a report */
  async resolveReport(reportId: string, status: string, notes: string | null, actorId: string) {
    if (!['RESOLVED', 'DISMISSED'].includes(status)) {
      throw new BadRequestException('Geçersiz durum: ' + status);
    }
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    return this.prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        notes,
        reviewedAt: new Date(),
        assignedToId: report.assignedToId ?? actorId,
      },
    });
  }

  /** Add/update notes on a report */
  async updateNotes(reportId: string, notes: string) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    return this.prisma.report.update({
      where: { id: reportId },
      data: { notes },
    });
  }

  /** Get a single report detail */
  async getReportDetail(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: { id: true, username: true, tag: true, avatarKey: true },
        },
        assignedTo: {
          select: { id: true, username: true, tag: true, avatarKey: true },
        },
      },
    });
    if (!report) throw new NotFoundException('Rapor bulunamadı');
    return report;
  }

  /** Find timed-out reports (assigned but not resolved in 24h) */
  async getTimedOutReports() {
    const cutoff = new Date(Date.now() - QUEUE_TIMEOUT_HOURS * 60 * 60 * 1000);
    return this.prisma.report.findMany({
      where: {
        status: 'IN_REVIEW',
        assignedAt: { lt: cutoff },
      },
      include: {
        assignedTo: {
          select: { id: true, username: true, tag: true },
        },
      },
    });
  }

  /** Get list of staff members for assignment dropdown */
  async getStaffMembers() {
    return this.prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'MODERATOR', 'SUPPORT', 'TRUST_SAFETY'] },
        isDisabled: false,
      },
      select: { id: true, username: true, tag: true, avatarKey: true, role: true },
      orderBy: { username: 'asc' },
    });
  }
}
