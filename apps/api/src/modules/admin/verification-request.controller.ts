import { Controller, Get, Post, Patch, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VerificationRequestService } from './verification-request.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Verification Requests')
@Controller('admin/verification-requests')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class VerificationRequestController {
  constructor(private readonly verificationService: VerificationRequestService) {}

  /** Create a new verification request */
  @Post()
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async createRequest(
    @CurrentUser() user: any,
    @Body() body: { userId?: string; serverId?: string; type: string; reason: string; evidence?: string },
  ) {
    return this.verificationService.createRequest({
      userId: body.userId || user.id,
      serverId: body.serverId,
      type: body.type,
      reason: body.reason,
      evidence: body.evidence,
    });
  }

  /** List verification requests with filters */
  @Get()
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async getRequests(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('search') search?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return this.verificationService.getRequests({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      type,
      search,
      sortOrder,
    });
  }

  /** Verification request stats */
  @Get('stats')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async getStats() {
    return this.verificationService.getStats();
  }

  /** Get verification request detail */
  @Get(':id')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async getRequestDetail(@Param('id') id: string) {
    return this.verificationService.getRequestDetail(id);
  }

  /** Review (approve/deny) a verification request */
  @Patch(':id/review')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async reviewRequest(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: 'APPROVED' | 'DENIED'; reviewNotes?: string },
  ) {
    return this.verificationService.reviewRequest({
      requestId: id,
      reviewerId: user.id,
      status: body.status,
      reviewNotes: body.reviewNotes,
    });
  }

  /** Withdraw a verification request */
  @Patch(':id/withdraw')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  async withdrawRequest(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.verificationService.withdrawRequest(id, user.id);
  }
}
