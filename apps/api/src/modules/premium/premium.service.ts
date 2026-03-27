import {
  Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException, Logger, Inject, forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { EntitlementService } from './entitlement.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class PremiumService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(PremiumService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(forwardRef(() => EntitlementService))
    private readonly entitlementService: EntitlementService,
    private readonly realtimeGateway: RealtimeGateway,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY') ?? '', {
      apiVersion: '2024-11-20.acacia' as any,
    });
  }

  // ── CHECKOUT ─────────────────────────────────────────────
  async createCheckoutSession(userId: string, priceId: string, successUrl: string, cancelUrl: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, stripeCustomerId: true, subscriptions: { where: { status: 'ACTIVE' }, take: 1 } },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    if (user.subscriptions.length > 0) {
      throw new ConflictException('Zaten aktif bir aboneliğiniz var');
    }

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({ email: user.email, metadata: { userId } });
      customerId = customer.id;
      await this.prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: customerId } });
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      subscription_data: { metadata: { userId } },
      allow_promotion_codes: true,
    });

    return { url: session.url };
  }

  // ── PORTAL ───────────────────────────────────────────────
  async createPortalSession(userId: string, returnUrl: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { stripeCustomerId: true },
    });
    if (!user?.stripeCustomerId) throw new NotFoundException('Stripe müşteri kaydı bulunamadı');

    const session = await this.stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: returnUrl,
    });

    return { url: session.url };
  }

  // ── SERVER BOOST ──────────────────────────────────────────
  async boostServer(userId: string, serverId: string, count = 1) {
    const inventory = await this.prisma.boostInventory.findUnique({ where: { userId } });
    const available = (inventory?.totalBoosts ?? 0) - (inventory?.usedBoosts ?? 0);
    if (!inventory || available < count) {
      throw new ForbiddenException('Yeterli boost hakkınız yok');
    }

    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Sunucu bulunamadı');

    await this.prisma.boostInventory.update({
      where: { userId },
      data: { usedBoosts: { increment: count } },
    });

    await this.prisma.serverBoost.createMany({
      data: Array.from({ length: count }, () => ({
        userId,
        serverId,
        endsAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      })),
    });

    // Recount boosts and update level
    const totalBoosts = await this.prisma.serverBoost.count({
      where: { serverId, endsAt: { gt: new Date() } },
    });

    const level = totalBoosts >= 14 ? 3 : totalBoosts >= 7 ? 2 : totalBoosts >= 2 ? 1 : 0;
    await this.prisma.server.update({ where: { id: serverId }, data: { boostLevel: level, boostCount: totalBoosts } });

    // Emit boost:new socket event to server members
    this.realtimeGateway.emitToServer(serverId, 'boost:new', {
      serverId,
      userId,
      boostLevel: level as 0 | 1 | 2 | 3,
    });

    return { boosted: true, count };
  }

  async unboostServer(userId: string, serverId: string) {
    const activeBoosts = await this.prisma.serverBoost.findMany({
      where: { userId, serverId, endsAt: { gt: new Date() } },
    });
    if (!activeBoosts.length) throw new NotFoundException('Bu sunucuya aktif boost yok');

    await this.prisma.serverBoost.deleteMany({ where: { userId, serverId } });
    await this.prisma.boostInventory.update({ where: { userId }, data: { usedBoosts: { decrement: activeBoosts.length } } });

    const totalBoosts = await this.prisma.serverBoost.count({ where: { serverId, endsAt: { gt: new Date() } } });
    const boostLevel = totalBoosts >= 14 ? 3 : totalBoosts >= 7 ? 2 : totalBoosts >= 2 ? 1 : 0;
    await this.prisma.server.update({ where: { id: serverId }, data: { boostLevel, boostCount: totalBoosts } });

    return { unboosted: true };
  }

  // ── WEBHOOK ─────────────────────────────────────────────
  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.config.get('STRIPE_WEBHOOK_SECRET') ?? '',
      );
    } catch {
      throw new BadRequestException('Geçersiz webhook imzası');
    }

    // Idempotency: skip already-processed events
    const existing = await this.prisma.webhookEvent.findUnique({
      where: { stripeEventId: event.id },
    });
    if (existing?.status === 'PROCESSED') {
      this.logger.log(`Webhook already processed: ${event.id}`);
      return { received: true };
    }

    // Log incoming event
    const webhookRecord = await this.prisma.webhookEvent.upsert({
      where: { stripeEventId: event.id },
      create: { stripeEventId: event.id, type: event.type, payload: JSON.stringify(event.data.object) },
      update: {},
    });

    this.logger.log(`Stripe webhook: ${event.type} (${event.id})`);

    try {
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await this.handleSubscriptionChange(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
        case 'invoice.paid':
          await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
          break;
        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
          break;
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          break;
      }

      await this.prisma.webhookEvent.update({
        where: { id: webhookRecord.id },
        data: { status: 'PROCESSED', processedAt: new Date() },
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      this.logger.error(`Webhook processing failed: ${event.type} — ${errorMsg}`);
      await this.prisma.webhookEvent.update({
        where: { id: webhookRecord.id },
        data: { status: 'FAILED', error: errorMsg },
      });
      throw err;
    }

    return { received: true };
  }

  // ── PRIVATE WEBHOOK HANDLERS ─────────────────────────────
  private async handleSubscriptionChange(sub: Stripe.Subscription) {
    const userId = sub.metadata?.userId;
    if (!userId) return;

    const status = sub.status === 'active' ? 'ACTIVE'
      : sub.status === 'past_due' ? 'PAST_DUE'
      : sub.status === 'trialing' ? 'TRIALING'
      : 'INCOMPLETE';

    const stripePriceId = sub.items.data[0]?.price?.id ?? '';
    const tier = this.getTierFromPriceId(stripePriceId);

    // Find matching Price in our DB
    const priceRecord = await this.prisma.price.findUnique({ where: { stripeId: stripePriceId } });

    // Upsert subscription by stripeId
    const existingSub = await this.prisma.subscription.findFirst({ where: { stripeId: sub.id } });

    if (existingSub) {
      await this.prisma.subscription.update({
        where: { id: existingSub.id },
        data: {
          status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
      });
    } else if (priceRecord) {
      await this.prisma.subscription.create({
        data: {
          userId,
          priceId: priceRecord.id,
          stripeId: sub.id,
          stripeCustomerId: (sub.customer as string) ?? '',
          status,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
      });
    }

    // Update user tier + boost entitlement
    const boostCount = tier === 'VORTEX_ULTRA' ? 4 : tier === 'VORTEX_PLUS' ? 2 : 0;

    await this.prisma.user.update({
      where: { id: userId },
      data: { premiumTier: tier, premiumSince: tier !== 'NONE' ? new Date() : null },
    });

    // Sync cosmetic entitlements based on new tier
    await this.entitlementService.syncEntitlements(userId, tier);

    if (boostCount > 0) {
      await this.prisma.boostInventory.upsert({
        where: { userId },
        create: { userId, totalBoosts: boostCount, usedBoosts: 0 },
        update: { totalBoosts: boostCount },
      });
    }
  }

  private async handleSubscriptionDeleted(sub: Stripe.Subscription) {
    const userId = sub.metadata?.userId;
    if (!userId) return;

    await this.prisma.subscription.updateMany({
      where: { stripeId: sub.id },
      data: { status: 'CANCELED', canceledAt: new Date() },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { premiumTier: 'NONE' },
    });

    // Revoke subscription-based entitlements
    await this.entitlementService.syncEntitlements(userId, 'NONE');
  }

  private async handleInvoicePaid(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    const user = await this.prisma.user.findFirst({ where: { stripeCustomerId: customerId } });
    if (!user) return;

    const subStripeId = typeof invoice.subscription === 'string'
      ? invoice.subscription
      : (invoice.subscription as any)?.id;
    const subscription = subStripeId
      ? await this.prisma.subscription.findFirst({ where: { stripeId: subStripeId } })
      : null;
    if (!subscription) return;

    await this.prisma.invoice.create({
      data: {
        subscriptionId: subscription.id,
        stripeId: invoice.id,
        amount: invoice.amount_paid,
        currency: invoice.currency,
        status: 'paid',
        pdfUrl: invoice.hosted_invoice_url ?? null,
      },
    });
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    const user = await this.prisma.user.findFirst({ where: { stripeCustomerId: customerId } });
    if (!user) return;

    const subStripeId = typeof invoice.subscription === 'string'
      ? invoice.subscription
      : (invoice.subscription as any)?.id;

    if (subStripeId) {
      // Mark subscription as PAST_DUE
      await this.prisma.subscription.updateMany({
        where: { stripeId: subStripeId },
        data: { status: 'PAST_DUE' },
      });

      // Update user tier to reflect payment issue
      await this.prisma.user.update({
        where: { id: user.id },
        data: { premiumTier: 'PAST_DUE' },
      });
    }

    // Store failed invoice record
    const subscription = subStripeId
      ? await this.prisma.subscription.findFirst({ where: { stripeId: subStripeId } })
      : null;
    if (subscription) {
      await this.prisma.invoice.upsert({
        where: { stripeId: invoice.id },
        create: {
          subscriptionId: subscription.id,
          stripeId: invoice.id,
          amount: invoice.amount_due,
          currency: invoice.currency,
          status: 'unpaid',
          pdfUrl: invoice.hosted_invoice_url ?? null,
        },
        update: { status: 'unpaid' },
      });
    }

    this.logger.warn(`Payment failed for user ${user.id}, invoice ${invoice.id}`);
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId ?? (session as any).subscription_details?.metadata?.userId;
    if (!userId || session.mode !== 'subscription') return;

    // Handle boost pack purchases
    if (session.metadata?.type === 'boost_pack') {
      const boostCount = parseInt(session.metadata.boostCount ?? '0', 10);
      if (boostCount > 0) {
        await this.prisma.boostInventory.upsert({
          where: { userId },
          create: { userId, totalBoosts: boostCount, usedBoosts: 0 },
          update: { totalBoosts: { increment: boostCount } },
        });
        this.logger.log(`Granted ${boostCount} extra boosts to user ${userId}`);
      }
      return;
    }

    // Handle cosmetic purchases
    if (session.metadata?.type === 'cosmetic_purchase') {
      const cosmeticKey = session.metadata.cosmeticKey;
      if (cosmeticKey) {
        await this.entitlementService.grantEntitlement(userId, cosmeticKey, 'purchase');
        this.logger.log(`Cosmetic purchased: ${cosmeticKey} by user ${userId}`);
      }
      return;
    }

    // Subscription checkout — ensure stripeCustomerId is synced
    if (session.mode === 'subscription') {
      const customerId = typeof session.customer === 'string' ? session.customer : (session.customer as any)?.id;
      if (customerId) {
        await this.prisma.user.update({
          where: { id: userId },
          data: { stripeCustomerId: customerId },
        });
      }
    }
  }

  private getTierFromPriceId(priceId: string): string {
    const ultraMonthly = this.config.get('STRIPE_ULTRA_MONTHLY_PRICE_ID') ?? '';
    const ultraYearly = this.config.get('STRIPE_ULTRA_YEARLY_PRICE_ID') ?? '';
    const plusMonthly = this.config.get('STRIPE_PLUS_MONTHLY_PRICE_ID') ?? '';
    const plusYearly = this.config.get('STRIPE_PLUS_YEARLY_PRICE_ID') ?? '';

    if ([ultraMonthly, ultraYearly].includes(priceId)) return 'VORTEX_ULTRA';
    if ([plusMonthly, plusYearly].includes(priceId)) return 'VORTEX_PLUS';
    return 'NONE';
  }

  async getSubscription(userId: string) {
    return this.prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { price: { include: { product: true } }, invoices: { orderBy: { createdAt: 'desc' }, take: 12 } },
    });
  }

  async getBoostInventory(userId: string) {
    return this.prisma.boostInventory.findUnique({ where: { userId } });
  }

  async getServerBoosts(serverId: string) {
    return this.prisma.serverBoost.findMany({
      where: { serverId, endsAt: { gt: new Date() } },
      include: { user: { select: { id: true, username: true, displayName: true, avatarKey: true } } },
      orderBy: { startedAt: 'desc' },
    });
  }

  async getUserBoosts(userId: string) {
    return this.prisma.serverBoost.findMany({
      where: { userId, endsAt: { gt: new Date() } },
      include: { server: { select: { id: true, name: true, iconKey: true } } },
      orderBy: { startedAt: 'desc' },
    });
  }

  async purchaseExtraBoosts(userId: string, count: number) {
    if (count < 1 || count > 10) {
      throw new BadRequestException('1-10 arası boost satın alınabilir');
    }

    // Create one-time Stripe checkout for boost packs
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, stripeCustomerId: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({ email: user.email, metadata: { userId } });
      customerId = customer.id;
      await this.prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: customerId } });
    }

    const boostPriceId = this.config.get('STRIPE_BOOST_PRICE_ID') ?? '';
    if (!boostPriceId) throw new BadRequestException('Boost fiyatı yapılandırılmamış');

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment',
      line_items: [{ price: boostPriceId, quantity: count }],
      success_url: `${this.config.get('FRONTEND_URL') ?? 'http://localhost:3000'}/settings?tab=premium&boost_success=1`,
      cancel_url: `${this.config.get('FRONTEND_URL') ?? 'http://localhost:3000'}/settings?tab=premium`,
      metadata: { userId, type: 'boost_pack', boostCount: String(count) },
    });

    return { url: session.url };
  }

  async getWebhookEvents(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.webhookEvent.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.webhookEvent.count(),
    ]);
    return { items, total, page, limit };
  }

  async retryWebhookEvent(eventId: string) {
    const record = await this.prisma.webhookEvent.findUnique({ where: { id: eventId } });
    if (!record || record.status !== 'FAILED') {
      throw new NotFoundException('Tekrar denenebilecek event bulunamadı');
    }

    // Re-fetch from Stripe and reprocess
    const event = await this.stripe.events.retrieve(record.stripeEventId);
    await this.prisma.webhookEvent.update({
      where: { id: eventId },
      data: { status: 'RECEIVED', error: null },
    });

    // Reprocess using the same switch logic
    try {
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await this.handleSubscriptionChange(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
        case 'invoice.paid':
          await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
          break;
        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
          break;
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          break;
      }
      await this.prisma.webhookEvent.update({
        where: { id: eventId },
        data: { status: 'PROCESSED', processedAt: new Date() },
      });
      return { retried: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      await this.prisma.webhookEvent.update({
        where: { id: eventId },
        data: { status: 'FAILED', error: errorMsg },
      });
      throw err;
    }
  }

  async getBillingHistory(userId: string) {
    return this.prisma.invoice.findMany({
      where: { subscription: { userId } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
