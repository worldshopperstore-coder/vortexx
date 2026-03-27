import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LevelsService } from './levels.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('levels')
@UseGuards(JwtAuthGuard)
export class LevelsController {
  constructor(private readonly levelsService: LevelsService) {}

  /** Kendi level bilgim */
  @Get('@me')
  async getMyLevel(@CurrentUser('id') userId: string) {
    const data = await this.levelsService.getUserLevel(userId);
    return { data };
  }

  /** Belirli kullanıcının level bilgisi */
  @Get('user/:userId')
  async getUserLevel(@Param('userId') userId: string) {
    const data = await this.levelsService.getUserLevel(userId);
    return { data };
  }

  /** XP geçmişim */
  @Get('@me/history')
  async getMyXpHistory(@CurrentUser('id') userId: string) {
    const data = await this.levelsService.getXpHistory(userId);
    return { data };
  }

  /** Global leaderboard */
  @Get('leaderboard')
  async getGlobalLeaderboard(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(1, parseInt(page || '1', 10) || 1);
    const l = Math.min(50, Math.max(1, parseInt(limit || '20', 10) || 20));
    const data = await this.levelsService.getGlobalLeaderboard(p, l);
    return { data };
  }

  /** Sunucu bazlı leaderboard */
  @Get('leaderboard/server/:serverId')
  async getServerLeaderboard(
    @Param('serverId') serverId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(1, parseInt(page || '1', 10) || 1);
    const l = Math.min(50, Math.max(1, parseInt(limit || '20', 10) || 20));
    const data = await this.levelsService.getServerLeaderboard(serverId, p, l);
    return { data };
  }
}
