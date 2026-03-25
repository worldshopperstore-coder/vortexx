import { Controller, Get, Post, Patch, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AppealService } from './appeal.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Appeals')
@Controller('admin/appeals')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class AppealController {
  constructor(private readonly appealService: AppealService) {}

  /** List appeals with filters */
  @Get()
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getAppeals(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('userId') userId?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return this.appealService.getAppeals({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      userId,
      sortOrder,
    });
  }

  /** Appeal stats */
  @Get('stats')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getStats() {
    return this.appealService.getStats();
  }

  /** Get appeal detail */
  @Get(':id')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getAppealDetail(@Param('id') id: string) {
    return this.appealService.getAppealDetail(id);
  }

  /** Review (approve/deny) an appeal */
  @Patch(':id/review')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async reviewAppeal(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: 'APPROVED' | 'DENIED'; reviewNotes?: string },
  ) {
    return this.appealService.reviewAppeal({
      appealId: id,
      reviewerId: user.id,
      status: body.status,
      reviewNotes: body.reviewNotes,
    });
  }
}
