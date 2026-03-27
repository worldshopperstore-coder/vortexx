import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PremiumAdminService {
  private readonly stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY') ?? '', {
      apiVersion: '2024-11-20.acacia' as any,
    });
  }

  async getStats() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      activeCount,
      pastDueCount,
      canceledCount,
      totalRevenue,
      monthlyRevenue,
      failedPayments,
      recentCancellations,
    ] = await Promise.all([
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.subscription.count({ where: { status: 'PAST_DUE' } }),
      this.prisma.subscription.count({ where: { status: 'CANCELED' } }),
      this.prisma.invoice.aggregate({
        where: { status: 'paid' },
        _sum: { amount: true },
      }),
      this.prisma.invoice.aggregate({
        where: { status: 'paid', createdAt: { gte: thirtyDaysAgo } },
        _sum: { amount: true },
      }),
      this.prisma.invoice.count({
        where: { status: 'unpaid', createdAt: { gte: thirtyDaysAgo } },
      }),
      this.prisma.subscription.count({
        where: { status: 'CANCELED', canceledAt: { gte: thirtyDaysAgo } },
      }),
    ]);

    return {
      active: activeCount,
      pastDue: pastDueCount,
      canceled: canceledCount,
      totalRevenue: totalRevenue._sum.amount ?? 0,
      monthlyRevenue: monthlyRevenue._sum.amount ?? 0,
      failedPayments,
      recentCancellations,
      churnRate: activeCount > 0
        ? Math.round((recentCancellations / (activeCount + recentCancellations)) * 10000) / 100
        : 0,
    };
  }

  async getSubscriptions(params: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.status) {
      where.status = params.status;
    }

    if (params.search) {
      where.user = {
        OR: [
          { username: { contains: params.search, mode: 'insensitive' } },
          { email: { contains: params.search, mode: 'insensitive' } },
        ],
      };
    }

    const orderBy: any = {};
    const sortBy = params.sortBy ?? 'createdAt';
    const sortOrder = params.sortOrder ?? 'desc';
    if (['createdAt', 'currentPeriodEnd', 'status'].includes(sortBy)) {
      orderBy[sortBy] = sortOrder;
    } else {
      orderBy.createdAt = 'desc';
    }

    const [data, total] = await Promise.all([
      this.prisma.subscription.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: { select: { id: true, username: true, tag: true, email: true, avatarKey: true, premiumTier: true } },
          price: { include: { product: { select: { id: true, name: true, tier: true } } } },
        },
      }),
      this.prisma.subscription.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getSubscriptionDetail(subscriptionId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        user: {
          select: {
            id: true, username: true, tag: true, email: true,
            avatarKey: true, premiumTier: true, premiumSince: true,
            stripeCustomerId: true, createdAt: true,
          },
        },
        price: { include: { product: true } },
        invoices: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });

    if (!subscription) {
      throw new NotFoundException('Abonelik bulunamadı');
    }

    return subscription;
  }

  async getPaymentHistory(params: {
    page?: number;
    limit?: number;
    status?: string;
    subscriptionId?: string;
    userId?: string;
  }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params.status) {
      where.status = params.status;
    }
    if (params.subscriptionId) {
      where.subscriptionId = params.subscriptionId;
    }
    if (params.userId) {
      where.subscription = { userId: params.userId };
    }

    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          subscription: {
            include: {
              user: { select: { id: true, username: true, tag: true, email: true } },
              price: { include: { product: { select: { name: true, tier: true } } } },
            },
          },
        },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async cancelSubscription(subscriptionId: string, adminId: string, reason?: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription) {
      throw new NotFoundException('Abonelik bulunamadı');
    }

    if (subscription.status === 'CANCELED') {
      throw new BadRequestException('Abonelik zaten iptal edilmiş');
    }

    // Cancel on Stripe
    try {
      await this.stripe.subscriptions.cancel(subscription.stripeId, {
        cancellation_details: { comment: reason ?? `Admin ${adminId} tarafından iptal edildi` },
      });
    } catch {
      // Continue even if Stripe cancel fails — may already be canceled there
    }

    const updated = await this.prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
        cancelAtPeriodEnd: false,
      },
    });

    await this.prisma.user.update({
      where: { id: subscription.userId },
      data: { premiumTier: 'NONE' },
    });

    return updated;
  }

  async refundPayment(invoiceId: string, adminId: string, reason?: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { subscription: true },
    });

    if (!invoice) {
      throw new NotFoundException('Fatura bulunamadı');
    }

    if (invoice.status !== 'paid') {
      throw new BadRequestException('Sadece ödenmiş faturalar iade edilebilir');
    }

    // Create actual Stripe refund
    try {
      const stripeInvoice = await this.stripe.invoices.retrieve(invoice.stripeId);
      if (stripeInvoice.charge) {
        const chargeId = typeof stripeInvoice.charge === 'string'
          ? stripeInvoice.charge
          : stripeInvoice.charge.id;
        await this.stripe.refunds.create({
          charge: chargeId,
          reason: 'requested_by_customer',
          metadata: { adminId, invoiceId, reason: reason ?? '' },
        });
      }
    } catch (err) {
      throw new BadRequestException(
        `Stripe iade işlemi başarısız: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const updated = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'void' },
    });

    return updated;
  }

  async flagFraud(subscriptionId: string, adminId: string, reason?: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { user: true },
    });

    if (!subscription) {
      throw new NotFoundException('Abonelik bulunamadı');
    }

    const updated = await this.prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
        cancelAtPeriodEnd: false,
      },
    });

    await this.prisma.user.update({
      where: { id: subscription.userId },
      data: { premiumTier: 'NONE', isDisabled: true },
    });

    return updated;
  }
}
