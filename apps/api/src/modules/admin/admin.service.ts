import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      activeUsers,
      disabledUsers,
      totalServers,
      premiumUsers,
      activeSubscriptions,
      pendingReports,
      totalReports,
      totalMessages,
      totalChannels,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({
        where: {
          isDisabled: false,
          updatedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      }),
      this.prisma.user.count({ where: { isDisabled: true } }),
      this.prisma.server.count(),
      this.prisma.user.count({
        where: { premiumTier: { not: 'NONE' } },
      }),
      this.prisma.subscription.count({
        where: { status: 'ACTIVE' },
      }),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.report.count(),
      this.prisma.message.count(),
      this.prisma.channel.count(),
    ]);

    return {
      users: {
        total: totalUsers,
        active24h: activeUsers,
        disabled: disabledUsers,
        premium: premiumUsers,
      },
      servers: {
        total: totalServers,
      },
      subscriptions: {
        active: activeSubscriptions,
      },
      reports: {
        pending: pendingReports,
        total: totalReports,
      },
      content: {
        messages: totalMessages,
        channels: totalChannels,
      },
    };
  }

  async getRecentReports(limit = 10) {
    return this.prisma.report.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        reporter: {
          select: { id: true, username: true, tag: true, avatarKey: true },
        },
      },
    });
  }

  async getRecentUsers(limit = 10) {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        username: true,
        tag: true,
        email: true,
        avatarKey: true,
        premiumTier: true,
        role: true,
        isVerified: true,
        isDisabled: true,
        createdAt: true,
      },
    });
  }

  // ── Extended KPI ─────────────────────────────────────────────────────

  async getExtendedKpi() {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      dau,
      wau,
      mau,
      totalUsers,
      premiumUsers,
      verifiedUsers,
      verifiedServers,
      totalServers,
      activeSubscriptions,
      newSubsThisMonth,
      canceledThisMonth,
      reportsThisWeek,
      reportsLastWeek,
      reportsThisMonth,
      paidRevenueMonth,
      boostCount,
    ] = await Promise.all([
      // DAU — updated within 24h, not disabled
      this.prisma.user.count({
        where: { isDisabled: false, updatedAt: { gte: oneDayAgo } },
      }),
      // WAU — updated within 7d
      this.prisma.user.count({
        where: { isDisabled: false, updatedAt: { gte: sevenDaysAgo } },
      }),
      // MAU — updated within 30d
      this.prisma.user.count({
        where: { isDisabled: false, updatedAt: { gte: thirtyDaysAgo } },
      }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { premiumTier: { not: 'NONE' } } }),
      this.prisma.user.count({ where: { isVerified: true } }),
      this.prisma.server.count({ where: { isDiscoverable: true } }),
      this.prisma.server.count(),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.subscription.count({
        where: { status: 'ACTIVE', createdAt: { gte: thirtyDaysAgo } },
      }),
      this.prisma.subscription.count({
        where: { status: 'CANCELED', canceledAt: { gte: thirtyDaysAgo } },
      }),
      // Reports this week
      this.prisma.report.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      // Reports last week (7-14 days ago)
      this.prisma.report.count({
        where: {
          createdAt: {
            gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
            lt: sevenDaysAgo,
          },
        },
      }),
      this.prisma.report.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      // Revenue this month
      this.prisma.invoice.aggregate({
        where: { status: 'paid', createdAt: { gte: thirtyDaysAgo } },
        _sum: { amount: true },
      }),
      // Active boosts
      this.prisma.serverBoost.count(),
    ]);

    const premiumConversion = totalUsers > 0
      ? Math.round((premiumUsers / totalUsers) * 10000) / 100
      : 0;

    const churnRate = (activeSubscriptions + canceledThisMonth) > 0
      ? Math.round((canceledThisMonth / (activeSubscriptions + canceledThisMonth)) * 10000) / 100
      : 0;

    const reportTrendPercent = reportsLastWeek > 0
      ? Math.round(((reportsThisWeek - reportsLastWeek) / reportsLastWeek) * 10000) / 100
      : 0;

    return {
      activity: { dau, wau, mau },
      premium: {
        totalPremium: premiumUsers,
        activeSubscriptions,
        newSubsThisMonth,
        canceledThisMonth,
        conversionRate: premiumConversion,
        churnRate,
        monthlyRevenue: paidRevenueMonth._sum.amount ?? 0,
      },
      verification: {
        verifiedUsers,
        verifiedServers,
      },
      reports: {
        thisWeek: reportsThisWeek,
        lastWeek: reportsLastWeek,
        thisMonth: reportsThisMonth,
        trendPercent: reportTrendPercent,
      },
      servers: {
        total: totalServers,
        discoverable: verifiedServers,
      },
      boosts: {
        active: boostCount,
      },
    };
  }

  // ── User Management ──────────────────────────────────────────────────

  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    premiumTier?: string;
    status?: string; // active | disabled | all
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.search) {
      where.OR = [
        { username: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { displayName: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.role && params.role !== 'all') {
      where.role = params.role;
    }
    if (params.premiumTier && params.premiumTier !== 'all') {
      where.premiumTier = params.premiumTier;
    }
    if (params.status === 'active') where.isDisabled = false;
    if (params.status === 'disabled') where.isDisabled = true;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          username: true,
          displayName: true,
          tag: true,
          email: true,
          avatarKey: true,
          premiumTier: true,
          role: true,
          isVerified: true,
          isDisabled: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        displayName: true,
        tag: true,
        email: true,
        avatarKey: true,
        bannerKey: true,
        bio: true,
        statusMessage: true,
        status: true,
        premiumTier: true,
        premiumSince: true,
        role: true,
        badges: true,
        isVerified: true,
        isBot: true,
        isDisabled: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            messages: true,
            ownedServers: true,
            serverMemberships: true,
            reports: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const subscription = await this.prisma.subscription.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: {
        id: true,
        status: true,
        currentPeriodEnd: true,
        cancelAtPeriodEnd: true,
      },
    });

    return { ...user, subscription };
  }

  async updateUserRole(userId: string, role: string, actorId: string) {
    const validRoles = ['USER', 'ADMIN', 'MODERATOR', 'SUPPORT', 'FINANCE', 'CONTENT_REVIEWER', 'TRUST_SAFETY'];
    if (!validRoles.includes(role)) {
      throw new BadRequestException('Geçersiz rol: ' + role);
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    if (userId === actorId) {
      throw new BadRequestException('Kendi rolünüzü değiştiremezsiniz');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, username: true, role: true },
    });
  }

  async toggleUserDisabled(userId: string, disabled: boolean, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    if (userId === actorId) {
      throw new BadRequestException('Kendi hesabınızı devre dışı bırakamazsınız');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isDisabled: disabled },
      select: { id: true, username: true, isDisabled: true },
    });
  }

  // ── Badge Management ──────────────────────────────────────────────────

  private readonly VALID_BADGES = [
    'verified', 'partner', 'moderator', 'developer', 'contributor',
    'bug_hunter', 'early_supporter', 'booster',
  ];

  async getUserBadges(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, tag: true, badges: true, premiumTier: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    let badges: string[];
    try { badges = JSON.parse(user.badges); } catch { badges = []; }
    return { ...user, badges };
  }

  async addBadge(userId: string, badge: string) {
    if (!this.VALID_BADGES.includes(badge)) {
      throw new BadRequestException(`Geçersiz rozet: ${badge}`);
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { badges: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    let badges: string[];
    try { badges = JSON.parse(user.badges); } catch { badges = []; }

    if (badges.includes(badge)) {
      throw new BadRequestException('Kullanıcı bu rozete zaten sahip');
    }

    badges.push(badge);
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { badges: JSON.stringify(badges) },
      select: { id: true, username: true, badges: true },
    });
    return { ...updated, badges };
  }

  async removeBadge(userId: string, badge: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { badges: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    let badges: string[];
    try { badges = JSON.parse(user.badges); } catch { badges = []; }

    if (!badges.includes(badge)) {
      throw new BadRequestException('Kullanıcı bu rozete sahip değil');
    }

    badges = badges.filter((b) => b !== badge);
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { badges: JSON.stringify(badges) },
      select: { id: true, username: true, badges: true },
    });
    return { ...updated, badges };
  }

  // ── Server Management ─────────────────────────────────────────────────

  async getServers(params: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string; // members | boostLevel | createdAt
    sortOrder?: string; // asc | desc
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { id: { contains: params.search, mode: 'insensitive' } },
        { vanityUrl: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    const sortBy = params.sortBy ?? 'createdAt';
    const sortOrder = params.sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortBy === 'members') {
      orderBy.members = { _count: sortOrder };
    } else if (sortBy === 'boostLevel') {
      orderBy.boostLevel = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    const [servers, total] = await Promise.all([
      this.prisma.server.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          iconKey: true,
          ownerId: true,
          boostCount: true,
          boostLevel: true,
          isDiscoverable: true,
          vanityUrl: true,
          createdAt: true,
          owner: {
            select: { id: true, username: true, tag: true },
          },
          _count: {
            select: { members: true, channels: true, bans: true },
          },
        },
      }),
      this.prisma.server.count({ where }),
    ]);

    return {
      servers,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getServerDetail(serverId: string) {
    const server = await this.prisma.server.findUnique({
      where: { id: serverId },
      select: {
        id: true,
        name: true,
        description: true,
        iconKey: true,
        bannerKey: true,
        ownerId: true,
        boostCount: true,
        boostLevel: true,
        isDiscoverable: true,
        verificationStatus: true,
        vanityUrl: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          select: { id: true, username: true, tag: true, avatarKey: true },
        },
        _count: {
          select: {
            members: true,
            channels: true,
            roles: true,
            bans: true,
            invites: true,
            emojis: true,
          },
        },
      },
    });

    if (!server) throw new NotFoundException('Sunucu bulunamadı');

    const reportCount = await this.prisma.report.count({
      where: { targetType: 'Server', targetId: serverId },
    });

    return { ...server, reportCount };
  }

  async updateServerVerification(serverId: string, status: string) {
    const validStatuses = ['NONE', 'VERIFIED', 'OFFICIAL', 'CREATOR'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Geçersiz doğrulama durumu. Geçerli: ${validStatuses.join(', ')}`);
    }
    return this.prisma.server.update({
      where: { id: serverId },
      data: { verificationStatus: status },
      select: { id: true, name: true, verificationStatus: true },
    });
  }

  // ── Report Management ─────────────────────────────────────────────────

  async getReports(params: {
    page?: number;
    limit?: number;
    status?: string;
    targetType?: string;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.status && params.status !== 'all') {
      where.status = params.status;
    }
    if (params.targetType && params.targetType !== 'all') {
      where.targetType = params.targetType;
    }

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          reporter: {
            select: { id: true, username: true, tag: true, avatarKey: true },
          },
        },
      }),
      this.prisma.report.count({ where }),
    ]);

    return {
      reports,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateReportStatus(
    reportId: string,
    status: string,
    actorId: string,
  ) {
    const validStatuses = ['PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Geçersiz rapor durumu: ' + status);
    }

    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Rapor bulunamadı');

    return this.prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        reviewedAt: status !== 'PENDING' ? new Date() : null,
      },
    });
  }
}
