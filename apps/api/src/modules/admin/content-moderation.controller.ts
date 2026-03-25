import {
  Controller, Get, Delete, Post, UseGuards, Query, Param, Body,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ContentModerationService } from './content-moderation.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin - Content Moderation')
@Controller('admin/content')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'CONTENT_REVIEWER', 'TRUST_SAFETY')
@RequirePermissions(AdminPermission.MODERATE_CONTENT)
export class ContentModerationController {
  constructor(private readonly modService: ContentModerationService) {}

  @Get('messages')
  searchMessages(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('authorId') authorId?: string,
    @Query('channelId') channelId?: string,
    @Query('serverId') serverId?: string,
    @Query('query') query?: string,
    @Query('hasAttachment') hasAttachment?: string,
  ) {
    return this.modService.searchMessages({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      authorId,
      channelId,
      serverId,
      query,
      hasAttachment: hasAttachment === 'true',
    });
  }

  @Delete('messages/:id')
  deleteMessage(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
    @Body('reason') reason?: string,
  ) {
    return this.modService.deleteMessage(id, actorId, reason);
  }

  @Post('messages/bulk-delete')
  bulkDeleteMessages(
    @Body('messageIds') messageIds: string[],
    @CurrentUser('id') actorId: string,
    @Body('reason') reason?: string,
  ) {
    return this.modService.bulkDeleteMessages(messageIds, actorId, reason);
  }

  @Post('messages/purge-user')
  purgeUserMessages(
    @Body('userId') userId: string,
    @CurrentUser('id') actorId: string,
    @Body('serverId') serverId?: string,
    @Body('reason') reason?: string,
  ) {
    return this.modService.purgeUserMessages(userId, actorId, serverId, reason);
  }
}
