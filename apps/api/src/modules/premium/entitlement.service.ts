import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Map premium tiers to the cosmetics they unlock
const TIER_ENTITLEMENTS: Record<string, string[]> = {
  VORTEX_PLUS: [
    'animated-avatar',
    'profile-banner',
    'badge-plus',
    'upload-50mb',
  ],
  VORTEX_ULTRA: [
    'animated-avatar',
    'profile-banner',
    'badge-plus',
    'upload-50mb',
    'animated-name',
    'name-effect',
    'custom-tag',
    'badge-ultra',
    'profile-theme-ultra',
    'upload-500mb',
  ],
};

@Injectable()
export class EntitlementService {
  private readonly logger = new Logger(EntitlementService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ── Sync entitlements when tier changes ───────────────────
  async syncEntitlements(userId: string, newTier: string) {
    const grantKeys = TIER_ENTITLEMENTS[newTier] ?? [];

    // Get current subscription-source entitlements
    const currentEntitlements = await this.prisma.userEntitlement.findMany({
      where: { userId, source: 'subscription' },
      include: { cosmetic: { select: { key: true } } },
    });

    const currentKeys = currentEntitlements.map((e) => e.cosmetic.key);
    const toGrant = grantKeys.filter((k) => !currentKeys.includes(k));
    const toRevoke = currentKeys.filter((k) => !grantKeys.includes(k));

    // Grant new entitlements
    if (toGrant.length > 0) {
      const cosmetics = await this.prisma.cosmeticItem.findMany({
        where: { key: { in: toGrant } },
      });
      for (const cosmetic of cosmetics) {
        await this.prisma.userEntitlement.upsert({
          where: { userId_cosmeticId: { userId, cosmeticId: cosmetic.id } },
          create: { userId, cosmeticId: cosmetic.id, source: 'subscription' },
          update: { source: 'subscription', expiresAt: null },
        });
      }
      this.logger.log(`Granted ${cosmetics.length} entitlements to user ${userId}`);
    }

    // Revoke removed entitlements (only subscription-source)
    if (toRevoke.length > 0) {
      const cosmeticsToRevoke = await this.prisma.cosmeticItem.findMany({
        where: { key: { in: toRevoke } },
      });
      const cosmeticIds = cosmeticsToRevoke.map((c) => c.id);
      await this.prisma.userEntitlement.deleteMany({
        where: { userId, cosmeticId: { in: cosmeticIds }, source: 'subscription' },
      });
      this.logger.log(`Revoked ${cosmeticIds.length} entitlements from user ${userId}`);
    }

    return { granted: toGrant.length, revoked: toRevoke.length };
  }

  // ── Grant a single entitlement (purchase/gift/reward) ─────
  async grantEntitlement(userId: string, cosmeticKey: string, source: string, expiresAt?: Date) {
    const cosmetic = await this.prisma.cosmeticItem.findUnique({ where: { key: cosmeticKey } });
    if (!cosmetic) return null;

    return this.prisma.userEntitlement.upsert({
      where: { userId_cosmeticId: { userId, cosmeticId: cosmetic.id } },
      create: { userId, cosmeticId: cosmetic.id, source, expiresAt: expiresAt ?? null },
      update: { source, expiresAt: expiresAt ?? null },
    });
  }

  // ── Revoke a specific entitlement ────────────────────────
  async revokeEntitlement(userId: string, cosmeticKey: string) {
    const cosmetic = await this.prisma.cosmeticItem.findUnique({ where: { key: cosmeticKey } });
    if (!cosmetic) return null;

    return this.prisma.userEntitlement.deleteMany({
      where: { userId, cosmeticId: cosmetic.id },
    });
  }

  // ── List all entitlements for a user ─────────────────────
  async getUserEntitlements(userId: string) {
    return this.prisma.userEntitlement.findMany({
      where: { userId },
      include: { cosmetic: true },
      orderBy: { grantedAt: 'desc' },
    });
  }

  // ── Check if user has a specific cosmetic ────────────────
  async hasEntitlement(userId: string, cosmeticKey: string): Promise<boolean> {
    const cosmetic = await this.prisma.cosmeticItem.findUnique({ where: { key: cosmeticKey } });
    if (!cosmetic) return false;

    const entitlement = await this.prisma.userEntitlement.findUnique({
      where: { userId_cosmeticId: { userId, cosmeticId: cosmetic.id } },
    });

    if (!entitlement) return false;
    if (entitlement.expiresAt && entitlement.expiresAt < new Date()) return false;
    return true;
  }

  // ── Clean up expired entitlements ────────────────────────
  async cleanExpiredEntitlements() {
    const result = await this.prisma.userEntitlement.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    this.logger.log(`Cleaned ${result.count} expired entitlements`);
    return { cleaned: result.count };
  }
}
