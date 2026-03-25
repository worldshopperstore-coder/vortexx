import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductSyncService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(ProductSyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY') ?? '', {
      apiVersion: '2024-11-20.acacia' as any,
    });
  }

  // ── Sync all active products & prices from Stripe ─────────
  async syncProductsFromStripe() {
    const stripeProducts = await this.stripe.products.list({ active: true, limit: 100 });
    let synced = 0;

    for (const sp of stripeProducts.data) {
      const tier = this.resolveTier(sp);

      await this.prisma.product.upsert({
        where: { stripeId: sp.id },
        create: {
          stripeId: sp.id,
          name: sp.name,
          description: sp.description ?? null,
          tier,
          isActive: sp.active,
        },
        update: {
          name: sp.name,
          description: sp.description ?? null,
          tier,
          isActive: sp.active,
        },
      });

      // Sync prices for this product
      const stripePrices = await this.stripe.prices.list({ product: sp.id, active: true, limit: 50 });
      for (const price of stripePrices.data) {
        const product = await this.prisma.product.findUnique({ where: { stripeId: sp.id } });
        if (!product) continue;

        await this.prisma.price.upsert({
          where: { stripeId: price.id },
          create: {
            stripeId: price.id,
            productId: product.id,
            unitAmount: price.unit_amount ?? 0,
            currency: price.currency,
            interval: price.recurring?.interval ?? 'month',
            intervalCount: price.recurring?.interval_count ?? 1,
            isActive: price.active,
          },
          update: {
            unitAmount: price.unit_amount ?? 0,
            currency: price.currency,
            interval: price.recurring?.interval ?? 'month',
            intervalCount: price.recurring?.interval_count ?? 1,
            isActive: price.active,
          },
        });
      }

      synced++;
    }

    this.logger.log(`Synced ${synced} products from Stripe`);
    return { synced };
  }

  // ── Get all products with prices (for frontend/pricing page) ──
  async getProducts() {
    return this.prisma.product.findMany({
      where: { isActive: true },
      include: { prices: { where: { isActive: true }, orderBy: { unitAmount: 'asc' } } },
      orderBy: { tier: 'asc' },
    });
  }

  // ── Lookup tier by Stripe price ID ────────────────────────
  async getTierByPriceId(stripePriceId: string): Promise<string> {
    const price = await this.prisma.price.findUnique({
      where: { stripeId: stripePriceId },
      include: { product: { select: { tier: true } } },
    });
    return price?.product?.tier ?? 'NONE';
  }

  // ── Get price record by stripe ID ────────────────────────
  async getPriceByStripeId(stripePriceId: string) {
    return this.prisma.price.findUnique({
      where: { stripeId: stripePriceId },
      include: { product: true },
    });
  }

  // ── Resolve tier from Stripe product metadata ─────────────
  private resolveTier(product: Stripe.Product): string {
    // Prefer metadata.tier, else match by name
    if (product.metadata?.tier) return product.metadata.tier;
    const name = product.name.toLowerCase();
    if (name.includes('ultra')) return 'VORTEX_ULTRA';
    if (name.includes('plus')) return 'VORTEX_PLUS';
    return 'NONE';
  }
}
