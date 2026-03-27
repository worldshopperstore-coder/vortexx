import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BoostExpiryService {
  private readonly logger = new Logger(BoostExpiryService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredBoosts() {
    const now = new Date();

    // Find expired boosts
    const expiredBoosts = await this.prisma.serverBoost.findMany({
      where: { endsAt: { lte: now } },
      select: { id: true, userId: true, serverId: true },
    });

    if (expiredBoosts.length === 0) return;

    this.logger.log(`Processing ${expiredBoosts.length} expired boosts`);

    // Delete expired boosts
    await this.prisma.serverBoost.deleteMany({
      where: { endsAt: { lte: now } },
    });

    // Return used boosts to inventory
    const userBoostCounts = new Map<string, number>();
    for (const boost of expiredBoosts) {
      userBoostCounts.set(boost.userId, (userBoostCounts.get(boost.userId) ?? 0) + 1);
    }

    for (const [userId, count] of userBoostCounts) {
      await this.prisma.boostInventory.updateMany({
        where: { userId },
        data: { usedBoosts: { decrement: count } },
      });
    }

    // Recalculate boost levels for affected servers
    const affectedServerIds = [...new Set(expiredBoosts.map((b) => b.serverId))];
    for (const serverId of affectedServerIds) {
      const activeCount = await this.prisma.serverBoost.count({
        where: { serverId, endsAt: { gt: now } },
      });

      const boostLevel = activeCount >= 14 ? 3 : activeCount >= 7 ? 2 : activeCount >= 2 ? 1 : 0;
      await this.prisma.server.update({
        where: { id: serverId },
        data: { boostLevel, boostCount: activeCount },
      });
    }

    this.logger.log(`Cleaned ${expiredBoosts.length} expired boosts across ${affectedServerIds.length} servers`);
  }
}
