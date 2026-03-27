import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// XP miktarları
const XP_AMOUNTS: Record<string, number> = {
  MESSAGE: 15,
  VOICE: 5,     // dakika başı
  REACTION: 5,
  DAILY: 50,
  BOOST: 100,
};

// Cooldown süreleri (ms)
const XP_COOLDOWN_MS = 60_000; // 60 saniye (mesaj spam koruması)

@Injectable()
export class LevelsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Belirli bir level için gereken toplam XP
   * Formül: 100 * level^1.5 (yuvarlanmış)
   */
  getXpForLevel(level: number): number {
    return Math.round(100 * Math.pow(level, 1.5));
  }

  /**
   * Toplam XP'den level ve kalan XP hesapla
   */
  calculateLevel(totalXp: number): { level: number; currentXp: number; nextLevelXp: number } {
    let level = 1;
    let remaining = totalXp;

    while (level < 100) {
      const needed = this.getXpForLevel(level);
      if (remaining < needed) break;
      remaining -= needed;
      level++;
    }

    return {
      level,
      currentXp: remaining,
      nextLevelXp: level >= 100 ? 0 : this.getXpForLevel(level),
    };
  }

  /**
   * Kullanıcıya XP ver (cooldown kontrollü)
   */
  async grantXp(
    userId: string,
    source: string,
    serverId?: string,
  ): Promise<{ leveled: boolean; oldLevel: number; newLevel: number } | null> {
    const amount = XP_AMOUNTS[source] ?? 0;
    if (amount <= 0) return null;

    // Cooldown kontrolü (MESSAGE ve REACTION için)
    if (source === 'MESSAGE' || source === 'REACTION') {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { xpCooldownAt: true },
      });
      if (user?.xpCooldownAt) {
        const elapsed = Date.now() - user.xpCooldownAt.getTime();
        if (elapsed < XP_COOLDOWN_MS) return null;
      }
    }

    // Mevcut kullanıcı bilgisi
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { totalXp: true, level: true },
    });
    if (!user) return null;

    const oldLevel = user.level;
    const newTotalXp = user.totalXp + amount;
    const { level: newLevel, currentXp } = this.calculateLevel(newTotalXp);

    // XP transaction kaydet
    await this.prisma.xpTransaction.create({
      data: { userId, amount, source, serverId },
    });

    // Kullanıcı güncelle
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: newTotalXp,
        level: newLevel,
        currentXp: currentXp,
        xpCooldownAt: (source === 'MESSAGE' || source === 'REACTION') ? new Date() : undefined,
      },
    });

    return {
      leveled: newLevel > oldLevel,
      oldLevel,
      newLevel,
    };
  }

  /**
   * Kullanıcının level bilgisi
   */
  async getUserLevel(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarKey: true,
        level: true,
        totalXp: true,
        currentXp: true,
      },
    });
    if (!user) return null;

    const nextLevelXp = user.level >= 100 ? 0 : this.getXpForLevel(user.level);

    return {
      ...user,
      nextLevelXp,
      progress: nextLevelXp > 0 ? Math.round((user.currentXp / nextLevelXp) * 100) : 100,
    };
  }

  /**
   * Global Leaderboard
   */
  async getGlobalLeaderboard(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { isDisabled: false, isBot: false },
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarKey: true,
          level: true,
          totalXp: true,
        },
        orderBy: [{ totalXp: 'desc' }, { createdAt: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where: { isDisabled: false, isBot: false, totalXp: { gt: 0 } } }),
    ]);

    return {
      users: users.map((u, i) => ({ ...u, rank: skip + i + 1 })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Sunucu bazlı leaderboard (XP transactions'dan hesaplanır)
   */
  async getServerLeaderboard(serverId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    // Sunucu XP toplamlarını XpTransaction'dan hesapla
    const results = await this.prisma.xpTransaction.groupBy({
      by: ['userId'],
      where: { serverId },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      skip,
      take: limit,
    });

    const totalCount = await this.prisma.xpTransaction.groupBy({
      by: ['userId'],
      where: { serverId },
    });

    // Kullanıcı detaylarını al
    const userIds = results.map((r) => r.userId);
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarKey: true,
        level: true,
        totalXp: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    return {
      users: results.map((r, i) => ({
        ...userMap.get(r.userId),
        serverXp: r._sum.amount ?? 0,
        rank: skip + i + 1,
      })),
      total: totalCount.length,
      page,
      totalPages: Math.ceil(totalCount.length / limit),
    };
  }

  /**
   * Kullanıcının XP geçmişi (son N kayıt)
   */
  async getXpHistory(userId: string, limit = 20) {
    return this.prisma.xpTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
