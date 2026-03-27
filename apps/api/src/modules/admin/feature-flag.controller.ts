import {
  Controller, Get, Post, Patch, Delete, Param, Query, Body,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { FeatureFlagService } from './feature-flag.service';

@Controller('admin/features')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN')
export class FeatureFlagController {
  constructor(private readonly flagService: FeatureFlagService) {}

  @Get()
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async getFlags(
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return { data: await this.flagService.getFlags({ category, search }) };
  }

  @Get('maintenance')
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async getMaintenanceMode() {
    return { data: await this.flagService.getMaintenanceMode() };
  }

  @Post()
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async createFlag(
    @Body() body: { key: string; name: string; description?: string; category?: string; isEnabled?: boolean },
    @CurrentUser('id') adminId: string,
  ) {
    return { data: await this.flagService.createFlag(body, adminId) };
  }

  @Patch(':key/toggle')
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async toggleFlag(
    @Param('key') key: string,
    @Body('isEnabled') isEnabled: boolean,
    @CurrentUser('id') adminId: string,
  ) {
    return { data: await this.flagService.toggleFlag(key, isEnabled, adminId) };
  }

  @Patch(':key')
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async updateFlag(
    @Param('key') key: string,
    @Body() body: { name?: string; description?: string; category?: string },
    @CurrentUser('id') adminId: string,
  ) {
    return { data: await this.flagService.updateFlag(key, body, adminId) };
  }

  @Delete(':key')
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async deleteFlag(@Param('key') key: string) {
    return { data: await this.flagService.deleteFlag(key) };
  }

  @Patch('maintenance/toggle')
  @RequirePermissions('MANAGE_FEATURE_FLAGS')
  async setMaintenanceMode(
    @Body() body: { enabled: boolean; message?: string },
    @CurrentUser('id') adminId: string,
  ) {
    return { data: await this.flagService.setMaintenanceMode(body.enabled, body.message, adminId) };
  }
}
