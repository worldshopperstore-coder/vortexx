import {
  Controller, Get, Patch, Delete, Param, Query,
  UseGuards, ParseUUIDPipe, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Bildirimleri listele' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async list(
    @CurrentUser() user: any,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    const notifications = await this.notificationsService.getNotifications(user.id, limit);
    return { data: notifications };
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Okunmamış bildirim sayısı' })
  async unreadCount(@CurrentUser() user: any) {
    const result = await this.notificationsService.getUnreadCount(user.id);
    return { data: result };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Bildirimi okundu işaretle' })
  async markRead(
    @CurrentUser() user: any,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const result = await this.notificationsService.markRead(id, user.id);
    return { data: result };
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Tüm bildirimleri okundu işaretle' })
  async markAllRead(@CurrentUser() user: any) {
    const result = await this.notificationsService.markAllRead(user.id);
    return { data: result };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Bildirimi sil' })
  async remove(
    @CurrentUser() user: any,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.notificationsService.deleteNotification(id, user.id);
    return { data: { deleted: true } };
  }

  @Delete()
  @ApiOperation({ summary: 'Tüm bildirimleri temizle' })
  async clearAll(@CurrentUser() user: any) {
    await this.notificationsService.clearAll(user.id);
    return { data: { cleared: true } };
  }
}
