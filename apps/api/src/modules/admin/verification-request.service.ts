import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VerificationRequestService {
  constructor(private readonly prisma: PrismaService) {}

  /** User/Admin creates a verification request */
  async createRequest(params: {
    userId: string;
    serverId?: string;
    type: string;
    reason: string;
    evidence?: string;
  }) {
    if (!params.reason?.trim()) {
      throw new BadRequestException('Başvuru sebebi zorunludur');
    }

    const validTypes = ['USER', 'SERVER', 'CREATOR', 'OFFICIAL'];
    if (!validTypes.includes(params.type)) {
      throw new BadRequestException('Geçersiz doğrulama türü');
    }

    // If SERVER type, serverId is required
    if (params.type === 'SERVER' && !params.serverId) {
      throw new BadRequestException('Sunucu doğrulaması için sunucu ID gereklidir');
    }

    // Prevent duplicate pending requests
    const existing = await this.prisma.verificationRequest.findFirst({
      where: {
        userId: params.userId,
        type: params.type,
        status: 'PENDING',
        ...(params.serverId ? { serverId: params.serverId } : {}),
      },
    });
    if (existing) {
      throw new BadRequestException('Zaten bekleyen bir başvurunuz var');
    }

    return this.prisma.verificationRequest.create({
      data: {
        userId: params.userId,
        serverId: params.serverId || null,
        type: params.type,
        reason: params.reason.trim(),
        evidence: params.evidence?.trim() || null,
      },
      include: {
        user: { select: { id: true, username: true, tag: true, avatarKey: true } },
        server: { select: { id: true, name: true, iconKey: true } },
      },
    });
  }

  /** Admin reviews (approves/denies) a verification request */
  async reviewRequest(params: {
    requestId: string;
    reviewerId: string;
    status: 'APPROVED' | 'DENIED';
    reviewNotes?: string;
  }) {
    const request = await this.prisma.verificationRequest.findUnique({
      where: { id: params.requestId },
      include: { user: true, server: true },
    });
    if (!request) throw new NotFoundException('Başvuru bulunamadı');
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Bu başvuru zaten incelenmiş');
    }

    const updated = await this.prisma.verificationRequest.update({
      where: { id: params.requestId },
      data: {
        status: params.status,
        reviewedAt: new Date(),
        reviewedById: params.reviewerId,
        reviewNotes: params.reviewNotes?.trim() || null,
      },
      include: {
        user: { select: { id: true, username: true, tag: true, avatarKey: true } },
        reviewer: { select: { id: true, username: true, tag: true } },
        server: { select: { id: true, name: true, iconKey: true } },
      },
    });

    // If approved, assign the badge
    if (params.status === 'APPROVED') {
      await this.assignBadge(request.userId, request.type, request.serverId);
    }

    return updated;
  }

  /** Assign verification badge upon approval */
  private async assignBadge(userId: string, type: string, serverId: string | null) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { badges: true },
    });
    if (!user) return;

    let badges: string[];
    try {
      badges = JSON.parse(user.badges);
    } catch {
      badges = [];
    }

    // Map verification type to badge key
    const badgeKey = type === 'OFFICIAL' ? 'partner' : 'verified';
    if (!badges.includes(badgeKey)) {
      badges.push(badgeKey);
      await this.prisma.user.update({
        where: { id: userId },
        data: { badges: JSON.stringify(badges), isVerified: true },
      });
    }
  }

  /** User withdraws their own pending request */
  async withdrawRequest(requestId: string, userId: string) {
    const request = await this.prisma.verificationRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Başvuru bulunamadı');
    if (request.userId !== userId) {
      throw new BadRequestException('Bu başvuru size ait değil');
    }
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Yalnızca bekleyen başvurular geri çekilebilir');
    }

    return this.prisma.verificationRequest.update({
      where: { id: requestId },
      data: { status: 'WITHDRAWN' },
    });
  }

  /** List verification requests with filters (admin) */
  async getRequests(params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
    search?: string;
    sortOrder?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status && params.status !== 'all') where.status = params.status;
    if (params.type && params.type !== 'all') where.type = params.type;
    if (params.search) {
      where.user = {
        OR: [
          { username: { contains: params.search, mode: 'insensitive' } },
          { email: { contains: params.search, mode: 'insensitive' } },
        ],
      };
    }

    const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [requests, total] = await Promise.all([
      this.prisma.verificationRequest.findMany({
        where,
        orderBy: { createdAt: sortOrder },
        skip,
        take: limit,
        include: {
          user: { select: { id: true, username: true, tag: true, avatarKey: true } },
          reviewer: { select: { id: true, username: true, tag: true } },
          server: { select: { id: true, name: true, iconKey: true } },
        },
      }),
      this.prisma.verificationRequest.count({ where }),
    ]);

    return {
      requests,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /** Get request detail */
  async getRequestDetail(requestId: string) {
    const request = await this.prisma.verificationRequest.findUnique({
      where: { id: requestId },
      include: {
        user: { select: { id: true, username: true, tag: true, avatarKey: true, role: true, badges: true } },
        reviewer: { select: { id: true, username: true, tag: true } },
        server: { select: { id: true, name: true, iconKey: true } },
      },
    });
    if (!request) throw new NotFoundException('Başvuru bulunamadı');
    return request;
  }

  /** Verification request stats */
  async getStats() {
    const [total, pending, approved, denied, withdrawn] = await Promise.all([
      this.prisma.verificationRequest.count(),
      this.prisma.verificationRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.verificationRequest.count({ where: { status: 'APPROVED' } }),
      this.prisma.verificationRequest.count({ where: { status: 'DENIED' } }),
      this.prisma.verificationRequest.count({ where: { status: 'WITHDRAWN' } }),
    ]);
    return { total, pending, approved, denied, withdrawn };
  }
}
