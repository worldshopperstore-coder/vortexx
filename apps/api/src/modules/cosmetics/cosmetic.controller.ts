import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { CosmeticService } from './cosmetic.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Cosmetics')
@Controller('cosmetics')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
export class CosmeticController {
  constructor(private readonly cosmeticService: CosmeticService) {}

  @Get('catalog')
  getCatalog() {
    return this.cosmeticService.getCatalog();
  }

  @Get('my-entitlements')
  getMyEntitlements(@CurrentUser() user: any) {
    return this.cosmeticService.getMyEntitlements(user.id);
  }

  @Get('active')
  getActiveCosmetics(@CurrentUser() user: any) {
    return this.cosmeticService.getActiveCosmetics(user.id);
  }

  @Patch('active')
  setActiveCosmetic(
    @CurrentUser() user: any,
    @Body('slot') slot: string,
    @Body('value') value: string | null,
  ) {
    return this.cosmeticService.setActiveCosmetic(user.id, slot, value);
  }

  @Post(':cosmeticId/purchase')
  purchaseCosmetic(@CurrentUser() user: any, @Param('cosmeticId') cosmeticId: string) {
    return this.cosmeticService.purchaseCosmetic(user.id, cosmeticId);
  }
}
