import { Controller, Get, Post, Patch, UseGuards, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ContentReviewService } from './content-review.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin — Content Review')
@Controller('admin/content-review')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'TRUST_SAFETY')
export class ContentReviewController {
  constructor(private readonly reviewService: ContentReviewService) {}

  @Get('stats')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getStats() {
    return this.reviewService.getStats();
  }

  @Get()
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getQueue(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('priority') priority?: string,
    @Query('assignedToId') assignedToId?: string,
  ) {
    return this.reviewService.getQueue({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status, type, priority, assignedToId,
    });
  }

  @Get(':id')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async getDetail(@Param('id') id: string) {
    return this.reviewService.getDetail(id);
  }

  @Post()
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async createReview(
    @Body() body: {
      type: string; targetUserId?: string; targetServerId?: string;
      contentUrl?: string; contentText?: string; reportId?: string; priority?: string;
    },
  ) {
    return this.reviewService.createReview(body);
  }

  @Patch(':id/assign')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async assignReview(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reviewService.assignReview(id, user.id);
  }

  @Patch(':id/unassign')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async unassignReview(@Param('id') id: string) {
    return this.reviewService.unassignReview(id);
  }

  @Patch(':id/review')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async reviewContent(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: string; reviewNotes?: string },
  ) {
    return this.reviewService.reviewContent(id, body, user.id);
  }

  @Patch(':id/priority')
  @RequirePermissions(AdminPermission.MODERATE_CONTENT)
  async updatePriority(
    @Param('id') id: string,
    @Body() body: { priority: string },
  ) {
    return this.reviewService.updatePriority(id, body.priority);
  }
}
