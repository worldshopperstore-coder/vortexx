import { Injectable, NotFoundException, ForbiddenException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { EntitlementService } from '../premium/entitlement.service';

@Injectable()
export class CosmeticService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(CosmeticService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly entitlementService: EntitlementService,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY') ?? '', {
      apiVersion: '2024-11-20.acacia' as any,
    });
  }

  // ── Catalog ─────────────────────────────────────────────
  async getCatalog() {
    return this.prisma.cosmeticItem.findMany({
      orderBy: [{ type: 'asc' }, { createdAt: 'desc' }],
    });
  }

  // ── User Entitlements ──────────────────────────────────
  async getMyEntitlements(userId: string) {
    return this.entitlementService.getUserEntitlements(userId);
  }

  // ── Active Cosmetics (from Profile) ────────────────────
  async getActiveCosmetics(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    return {
      avatarFrame: profile?.avatarFrame ?? null,
      nameEffect: profile?.nameEffect ?? null,
      tagStyle: profile?.tagEffect ?? null,
      profileTheme: profile?.profileTheme ?? null,
      activeBadges: [],
      banner: null,
    };
  }

  // ── Set Active Cosmetic ────────────────────────────────
  async setActiveCosmetic(userId: string, slot: string, value: string | null) {
    // Verify ownership if setting a value
    if (value) {
      const has = await this.entitlementService.hasEntitlement(userId, value);
      if (!has) throw new ForbiddenException('Bu kozmetiğe sahip değilsiniz');
    }

    const fieldMap: Record<string, string> = {
      avatarFrame: 'avatarFrame',
      nameEffect: 'nameEffect',
      tagStyle: 'tagEffect',
      profileTheme: 'profileTheme',
    };

    const field = fieldMap[slot];
    if (!field) throw new BadRequestException('Geçersiz slot');

    await this.prisma.profile.upsert({
      where: { userId },
      create: { userId, [field]: value },
      update: { [field]: value },
    });
  }

  // ── Purchase Cosmetic (one-time Stripe Payment Intent) ─
  async purchaseCosmetic(userId: string, cosmeticId: string) {
    const cosmetic = await this.prisma.cosmeticItem.findUnique({ where: { id: cosmeticId } });
    if (!cosmetic) throw new NotFoundException('Kozmetik bulunamadı');

    if (cosmetic.price <= 0) {
      throw new BadRequestException('Bu kozmetik satın alınamaz (tier ile gelir)');
    }

    // Check tier requirement
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { premiumTier: true, stripeCustomerId: true, email: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    if (cosmetic.requiredTier !== 'NONE') {
      const tierOrder = ['NONE', 'VORTEX_PLUS', 'VORTEX_ULTRA'];
      const userTierIdx = tierOrder.indexOf(user.premiumTier);
      const requiredIdx = tierOrder.indexOf(cosmetic.requiredTier);
      if (userTierIdx < requiredIdx) {
        throw new ForbiddenException(`Bu kozmetik için ${cosmetic.requiredTier} gerekli`);
      }
    }

    // Check already owned
    const existing = await this.prisma.userEntitlement.findUnique({
      where: { userId_cosmeticId: { userId, cosmeticId } },
    });
    if (existing) throw new BadRequestException('Bu kozmetiğe zaten sahipsiniz');

    // Check limited availability
    if (cosmetic.isLimited && cosmetic.availableUntil && cosmetic.availableUntil < new Date()) {
      throw new BadRequestException('Bu kozmetiğin satış süresi doldu');
    }

    // Create Stripe Payment Intent
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({ email: user.email, metadata: { userId } });
      customerId = customer.id;
      await this.prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: customerId } });
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: cosmetic.name, description: cosmetic.description ?? undefined },
          unit_amount: cosmetic.price,
        },
        quantity: 1,
      }],
      success_url: `${this.config.get('FRONTEND_URL') ?? 'http://localhost:3000'}/settings?tab=premium&cosmetic_success=1`,
      cancel_url: `${this.config.get('FRONTEND_URL') ?? 'http://localhost:3000'}/shop`,
      metadata: { userId, type: 'cosmetic_purchase', cosmeticId, cosmeticKey: cosmetic.key },
    });

    return { url: session.url };
  }

  // ── Handle checkout completed for cosmetic purchases ───
  async handleCosmeticPurchaseCompleted(userId: string, cosmeticKey: string) {
    await this.entitlementService.grantEntitlement(userId, cosmeticKey, 'purchase');
    this.logger.log(`Cosmetic purchased: ${cosmeticKey} by user ${userId}`);
  }
}
