import { Controller, Get, Patch, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ReportQueueService } from './report-queue.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Report Queue')
@Controller('admin/report-queue')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'SUPPORT', 'TRUST_SAFETY')
export class ReportQueueController {
  constructor(private readonly queueService: ReportQueueService) {}

  @Get()
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getQueue(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('targetType') targetType?: string,
    @Query('assignedToId') assignedToId?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return this.queueService.getQueue({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      priority,
      targetType,
      assignedToId,
      sortBy,
      sortOrder,
    });
  }

  @Get('stats')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getStats() {
    return this.queueService.getQueueStats();
  }

  @Get('staff')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getStaff() {
    return this.queueService.getStaffMembers();
  }

  @Get('timed-out')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getTimedOut() {
    return this.queueService.getTimedOutReports();
  }

  @Get(':id')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getDetail(@Param('id') id: string) {
    return this.queueService.getReportDetail(id);
  }

  @Patch(':id/assign')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  assign(
    @Param('id') id: string,
    @Body('assigneeId') assigneeId: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.queueService.assignReport(id, assigneeId, actorId);
  }

  @Patch(':id/unassign')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  unassign(@Param('id') id: string) {
    return this.queueService.unassignReport(id);
  }

  @Patch(':id/priority')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  updatePriority(
    @Param('id') id: string,
    @Body('priority') priority: string,
  ) {
    return this.queueService.updatePriority(id, priority);
  }

  @Patch(':id/resolve')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  resolve(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('notes') notes: string | null,
    @CurrentUser('id') actorId: string,
  ) {
    return this.queueService.resolveReport(id, status, notes, actorId);
  }

  @Patch(':id/notes')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  updateNotes(
    @Param('id') id: string,
    @Body('notes') notes: string,
  ) {
    return this.queueService.updateNotes(id, notes);
  }
}
