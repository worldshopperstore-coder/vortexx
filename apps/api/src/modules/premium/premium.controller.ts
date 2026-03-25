import {
  Controller, Get, Post, Delete, Body, Param, Headers, RawBodyRequest,
  Req, UseGuards, HttpCode, HttpStatus, ParseUUIDPipe, Query,
} from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PremiumService } from './premium.service';
import { ProductSyncService } from './product-sync.service';
import { EntitlementService } from './entitlement.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/auth.decorators';

@ApiTags('Premium')
@Controller('premium')
export class PremiumController {
  constructor(
    private readonly premiumService: PremiumService,
    private readonly productSyncService: ProductSyncService,
    private readonly entitlementService: EntitlementService,
  ) {}

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('subscription')
  getSubscription(@CurrentUser() user: any) {
    return this.premiumService.getSubscription(user.id);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  createCheckout(
    @CurrentUser() user: any,
    @Body('priceId') priceId: string,
    @Body('successUrl') successUrl: string,
    @Body('cancelUrl') cancelUrl: string,
  ) {
    return this.premiumService.createCheckoutSession(user.id, priceId, successUrl, cancelUrl);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('portal')
  createPortal(@CurrentUser() user: any, @Body('returnUrl') returnUrl: string) {
    return this.premiumService.createPortalSession(user.id, returnUrl);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('boosts')
  getBoosts(@CurrentUser() user: any) {
    return this.premiumService.getBoostInventory(user.id);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('servers/:serverId/boost')
  boostServer(
    @CurrentUser() user: any,
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Body('count') count?: number,
  ) {
    return this.premiumService.boostServer(user.id, serverId, count ?? 1);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('servers/:serverId/boost')
  @HttpCode(HttpStatus.OK)
  unboostServer(@CurrentUser() user: any, @Param('serverId', ParseUUIDPipe) serverId: string) {
    return this.premiumService.unboostServer(user.id, serverId);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('boosts/active')
  getUserBoosts(@CurrentUser() user: any) {
    return this.premiumService.getUserBoosts(user.id);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('servers/:serverId/boosts')
  getServerBoosts(@Param('serverId', ParseUUIDPipe) serverId: string) {
    return this.premiumService.getServerBoosts(serverId);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('boosts/purchase')
  purchaseExtraBoosts(@CurrentUser() user: any, @Body('count') count: number) {
    return this.premiumService.purchaseExtraBoosts(user.id, count ?? 1);
  }

  // ── PRODUCTS & PRICING ─────────────────────────────────────
  @Public()
  @Get('products')
  getProducts() {
    return this.productSyncService.getProducts();
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('products/sync')
  syncProducts() {
    return this.productSyncService.syncProductsFromStripe();
  }

  // ── ENTITLEMENTS ─────────────────────────────────────────
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('entitlements')
  getEntitlements(@CurrentUser() user: any) {
    return this.entitlementService.getUserEntitlements(user.id);
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('entitlements/check/:key')
  async checkEntitlement(@CurrentUser() user: any, @Param('key') key: string) {
    const has = await this.entitlementService.hasEntitlement(user.id, key);
    return { hasEntitlement: has };
  }

  // ── STRIPE WEBHOOK (no auth) ─────────────────────────────
  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    return this.premiumService.handleWebhook(req.rawBody!, signature);
  }

  // ── BILLING HISTORY ───────────────────────────────────────
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('billing-history')
  getBillingHistory(@CurrentUser() user: any) {
    return this.premiumService.getBillingHistory(user.id);
  }

  // ── WEBHOOK EVENTS (admin) ────────────────────────────────
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Get('webhook-events')
  getWebhookEvents(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.premiumService.getWebhookEvents(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 50,
    );
  }

  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard)
  @Post('webhook-events/:id/retry')
  retryWebhookEvent(@Param('id') id: string) {
    return this.premiumService.retryWebhookEvent(id);
  }
}
