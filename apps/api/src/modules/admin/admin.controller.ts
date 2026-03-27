import { Controller, Get, Post, Patch, Delete, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'SUPPORT', 'FINANCE', 'CONTENT_REVIEWER', 'TRUST_SAFETY')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @RequirePermissions(AdminPermission.VIEW_DASHBOARD)
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('dashboard/kpi')
  @RequirePermissions(AdminPermission.VIEW_DASHBOARD)
  getExtendedKpi() {
    return this.adminService.getExtendedKpi();
  }

  @Get('reports/recent')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getRecentReports(@Query('limit') limit?: string) {
    return this.adminService.getRecentReports(limit ? parseInt(limit, 10) : 10);
  }

  @Get('users/recent')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  getRecentUsers(@Query('limit') limit?: string) {
    return this.adminService.getRecentUsers(limit ? parseInt(limit, 10) : 10);
  }

  // ── User Management ──────────────────────────────────────────────────

  @Get('users')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('premiumTier') premiumTier?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getUsers({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      search,
      role,
      premiumTier,
      status,
    });
  }

  @Get('users/:id')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Roles('ADMIN')
  @RequirePermissions(AdminPermission.MANAGE_ROLES)
  @Patch('users/:id/role')
  updateUserRole(
    @Param('id') id: string,
    @Body('role') role: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.adminService.updateUserRole(id, role, actorId);
  }

  @Roles('ADMIN', 'MODERATOR')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  @Patch('users/:id/disable')
  toggleUserDisabled(
    @Param('id') id: string,
    @Body('disabled') disabled: boolean,
    @CurrentUser('id') actorId: string,
  ) {
    return this.adminService.toggleUserDisabled(id, disabled, actorId);
  }

  // ── Badge Management ───────────────────────────────────────────────

  @Get('users/:id/badges')
  @RequirePermissions(AdminPermission.MANAGE_USERS)
  getUserBadges(@Param('id') id: string) {
    return this.adminService.getUserBadges(id);
  }

  @Post('users/:id/badges')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  addBadge(
    @Param('id') id: string,
    @Body('badge') badge: string,
  ) {
    return this.adminService.addBadge(id, badge);
  }

  @Delete('users/:id/badges/:badge')
  @RequirePermissions(AdminPermission.MANAGE_VERIFICATION)
  removeBadge(
    @Param('id') id: string,
    @Param('badge') badge: string,
  ) {
    return this.adminService.removeBadge(id, badge);
  }

  // ── Server Management ────────────────────────────────────────────────

  @Get('servers')
  @RequirePermissions(AdminPermission.MANAGE_SERVERS)
  getServers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return this.adminService.getServers({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      search,
      sortBy,
      sortOrder,
    });
  }

  @Get('servers/:id')
  @RequirePermissions(AdminPermission.MANAGE_SERVERS)
  getServerDetail(@Param('id') id: string) {
    return this.adminService.getServerDetail(id);
  }

  @Patch('servers/:id/verification')
  @RequirePermissions(AdminPermission.MANAGE_SERVERS)
  updateServerVerification(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.adminService.updateServerVerification(id, status);
  }

  // ── Report Management ────────────────────────────────────────────────

  @Get('reports')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  getReports(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('targetType') targetType?: string,
  ) {
    return this.adminService.getReports({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      targetType,
    });
  }

  @Roles('ADMIN', 'MODERATOR')
  @RequirePermissions(AdminPermission.MANAGE_REPORTS)
  @Patch('reports/:id')
  updateReportStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.adminService.updateReportStatus(id, status, actorId);
  }
}
