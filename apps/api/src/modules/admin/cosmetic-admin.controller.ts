import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Roles } from '../../common/decorators/auth.decorators';
import { CosmeticAdminService } from './cosmetic-admin.service';

@Controller('admin/cosmetics')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN')
export class CosmeticAdminController {
  constructor(private readonly cosmeticAdminService: CosmeticAdminService) {}

  @Get()
  @RequirePermissions('MANAGE_PREMIUM')
  async getCosmeticItems(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('type') type?: string,
    @Query('rarity') rarity?: string,
    @Query('search') search?: string,
  ) {
    return { data: await this.cosmeticAdminService.getCosmeticItems({ page, limit, type, rarity, search }) };
  }

  @Post()
  @RequirePermissions('MANAGE_PREMIUM')
  async createCosmeticItem(@Body() body: any) {
    return { data: await this.cosmeticAdminService.createCosmeticItem(body) };
  }

  @Patch(':id')
  @RequirePermissions('MANAGE_PREMIUM')
  async updateCosmeticItem(@Param('id') id: string, @Body() body: any) {
    return { data: await this.cosmeticAdminService.updateCosmeticItem(id, body) };
  }

  @Delete(':id')
  @RequirePermissions('MANAGE_PREMIUM')
  async deleteCosmeticItem(@Param('id') id: string) {
    return { data: await this.cosmeticAdminService.deleteCosmeticItem(id) };
  }

  @Get('stats')
  @RequirePermissions('MANAGE_PREMIUM')
  async getStats() {
    return { data: await this.cosmeticAdminService.getEntitlementStats() };
  }
}
