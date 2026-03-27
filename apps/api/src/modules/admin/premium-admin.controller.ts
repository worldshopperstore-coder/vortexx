import {
  Controller, Get, Patch, Post, Param, Query, Body,
  UseGuards, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PremiumAdminService } from './premium-admin.service';

@Controller('admin/premium')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'FINANCE')
export class PremiumAdminController {
  constructor(private readonly premiumAdminService: PremiumAdminService) {}

  @Get('subscriptions/stats')
  @RequirePermissions('MANAGE_PREMIUM')
  async getStats() {
    return { data: await this.premiumAdminService.getStats() };
  }

  @Get('subscriptions')
  @RequirePermissions('MANAGE_PREMIUM')
  async getSubscriptions(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return {
      data: await this.premiumAdminService.getSubscriptions({
        page, limit, status, search, sortBy, sortOrder,
      }),
    };
  }

  @Get('subscriptions/:id')
  @RequirePermissions('MANAGE_PREMIUM')
  async getSubscriptionDetail(@Param('id') id: string) {
    return { data: await this.premiumAdminService.getSubscriptionDetail(id) };
  }

  @Patch('subscriptions/:id/cancel')
  @RequirePermissions('MANAGE_PREMIUM')
  async cancelSubscription(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body('reason') reason?: string,
  ) {
    return { data: await this.premiumAdminService.cancelSubscription(id, adminId, reason) };
  }

  @Post('refund')
  @RequirePermissions('MANAGE_PREMIUM')
  async refundPayment(
    @Body('invoiceId') invoiceId: string,
    @CurrentUser('id') adminId: string,
    @Body('reason') reason?: string,
  ) {
    return { data: await this.premiumAdminService.refundPayment(invoiceId, adminId, reason) };
  }

  @Post('flag-fraud')
  @RequirePermissions('MANAGE_PREMIUM')
  async flagFraud(
    @Body('subscriptionId') subscriptionId: string,
    @CurrentUser('id') adminId: string,
    @Body('reason') reason?: string,
  ) {
    return { data: await this.premiumAdminService.flagFraud(subscriptionId, adminId, reason) };
  }

  @Get('payments')
  @RequirePermissions('VIEW_FINANCE')
  async getPaymentHistory(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: string,
    @Query('subscriptionId') subscriptionId?: string,
    @Query('userId') userId?: string,
  ) {
    return {
      data: await this.premiumAdminService.getPaymentHistory({
        page, limit, status, subscriptionId, userId,
      }),
    };
  }
}
