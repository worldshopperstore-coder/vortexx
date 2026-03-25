import { Controller, Get, Post, Patch, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ModerationActionService } from './moderation-action.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Moderation Actions')
@Controller('admin/moderation')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class ModerationActionController {
  constructor(private readonly modService: ModerationActionService) {}

  /** Apply a moderation action */
  @Post('actions')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async createAction(
    @CurrentUser() user: any,
    @Body() body: { targetId: string; type: string; reason: string; duration?: number; reportId?: string; notes?: string },
  ) {
    return this.modService.createAction({
      targetId: body.targetId,
      actorId: user.id,
      type: body.type,
      reason: body.reason,
      duration: body.duration,
      reportId: body.reportId,
      notes: body.notes,
    });
  }

  /** Revoke an active action */
  @Patch('actions/:id/revoke')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async revokeAction(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { reason: string },
  ) {
    return this.modService.revokeAction(id, user.id, body.reason);
  }

  /** List actions with filters */
  @Get('actions')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getActions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('targetId') targetId?: string,
    @Query('actorId') actorId?: string,
    @Query('type') type?: string,
    @Query('isActive') isActive?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('search') search?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.modService.getActions({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      targetId,
      actorId,
      type,
      isActive,
      sortBy,
      sortOrder,
      search,
      dateFrom,
      dateTo,
    });
  }

  /** Get active actions for a specific user */
  @Get('users/:userId/actions')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getUserActions(@Param('userId') userId: string) {
    return this.modService.getUserActions(userId);
  }

  /** Full moderation history for a user (active + revoked) */
  @Get('users/:userId/history')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getUserHistory(@Param('userId') userId: string) {
    return this.modService.getUserHistory(userId);
  }

  /** Single action detail */
  @Get('actions/:id')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getActionDetail(@Param('id') id: string) {
    return this.modService.getActionDetail(id);
  }

  /** Moderation stats */
  @Get('stats')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  async getStats() {
    return this.modService.getStats();
  }
}
