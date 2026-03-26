import { Controller, Get, Post, Patch, Delete, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LinkModerationService } from './link-moderation.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Link Moderation')
@Controller('admin/link-moderation')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class LinkModerationController {
  constructor(private readonly linkService: LinkModerationService) {}

  /* ── Stats ──────────────────────────────────────────── */

  @Get('stats')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getStats() {
    return this.linkService.getStats();
  }

  /* ── Domain Rules ─────────────────────────────────────── */

  @Get('domain-rules')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getDomainRules(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string,
    @Query('search') search?: string,
  ) {
    return this.linkService.getDomainRules({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      action,
      search,
    });
  }

  @Post('domain-rules')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async addDomainRule(
    @CurrentUser() user: any,
    @Body() body: { domain: string; action: string; reason?: string },
  ) {
    return this.linkService.addDomainRule(body, user.id);
  }

  @Patch('domain-rules/:id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async updateDomainRule(
    @Param('id') id: string,
    @Body() body: { action?: string; reason?: string },
  ) {
    return this.linkService.updateDomainRule(id, body);
  }

  @Delete('domain-rules/:id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async deleteDomainRule(@Param('id') id: string) {
    return this.linkService.deleteDomainRule(id);
  }

  /* ── Link Reports ─────────────────────────────────────── */

  @Get('reports')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getLinkReports(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.linkService.getLinkReports({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status,
    });
  }

  @Post('reports')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async createLinkReport(
    @CurrentUser() user: any,
    @Body() body: { targetUserId: string; platform: string; url: string; reason: string },
  ) {
    return this.linkService.createLinkReport(body, user.id);
  }

  @Patch('reports/:id/review')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async reviewLinkReport(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: string; reviewNotes?: string },
  ) {
    return this.linkService.reviewLinkReport(id, body, user.id);
  }
}
