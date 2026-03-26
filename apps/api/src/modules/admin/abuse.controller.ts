import { Controller, Get, Post, Patch, Delete, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AbuseService } from './abuse.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Abuse / Security')
@Controller('admin/abuse')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class AbuseController {
  constructor(private readonly abuseService: AbuseService) {}

  // ── Stats ──────────────────────────────────────────────────────────────
  @Get('stats')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getStats() {
    return this.abuseService.getStats();
  }

  // ── Incidents ──────────────────────────────────────────────────────────
  @Get('incidents')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getIncidents(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('severity') severity?: string,
    @Query('assignedToId') assignedToId?: string,
  ) {
    return this.abuseService.getIncidents({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status, type, severity, assignedToId,
    });
  }

  @Get('incidents/:id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getIncident(@Param('id') id: string) {
    return this.abuseService.getIncident(id);
  }

  @Post('incidents')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async createIncident(
    @Body() body: {
      type: string; severity?: string; title: string;
      description?: string; relatedUserIds?: string[]; relatedIPs?: string[];
    },
  ) {
    return this.abuseService.createIncident(body);
  }

  @Patch('incidents/:id/assign')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async assignIncident(@Param('id') id: string, @CurrentUser() user: any) {
    return this.abuseService.assignIncident(id, user.id);
  }

  @Patch('incidents/:id/resolve')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async resolveIncident(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: string; resolvedNotes?: string },
  ) {
    return this.abuseService.resolveIncident(id, body, user.id);
  }

  @Patch('incidents/:id/severity')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async updateSeverity(
    @Param('id') id: string,
    @Body() body: { severity: string },
  ) {
    return this.abuseService.updateSeverity(id, body.severity);
  }

  // ── IP Security Rules ─────────────────────────────────────────────────
  @Get('ip-rules')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getIPRules(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string,
    @Query('search') search?: string,
  ) {
    return this.abuseService.getIPRules({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      action, search,
    });
  }

  @Post('ip-rules')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async addIPRule(
    @Body() body: { ipAddress: string; action: string; reason?: string; expiresAt?: string },
    @CurrentUser() user: any,
  ) {
    return this.abuseService.addIPRule(body, user.id);
  }

  @Patch('ip-rules/:id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async updateIPRule(
    @Param('id') id: string,
    @Body() body: { action?: string; reason?: string; expiresAt?: string | null },
  ) {
    return this.abuseService.updateIPRule(id, body);
  }

  @Delete('ip-rules/:id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async deleteIPRule(@Param('id') id: string) {
    return this.abuseService.deleteIPRule(id);
  }
}
