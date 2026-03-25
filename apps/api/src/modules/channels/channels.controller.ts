import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param, UseGuards, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { ChannelsService } from './channels.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Channels')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('channels')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Get(':channelId')
  getChannel(@Param('channelId', ParseUUIDPipe) channelId: string, @CurrentUser() user: any) {
    return this.channelsService.getChannel(channelId, user.id);
  }

  @Patch(':channelId')
  updateChannel(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: any,
    @Body() dto: any,
  ) {
    return this.channelsService.updateChannel(channelId, user.id, dto);
  }

  @Delete(':channelId')
  @HttpCode(HttpStatus.OK)
  deleteChannel(@Param('channelId', ParseUUIDPipe) channelId: string, @CurrentUser() user: any) {
    return this.channelsService.deleteChannel(channelId, user.id);
  }

  @Put(':channelId/permissions/:targetId')
  updatePermission(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
    @Body() body: { targetType: 'role' | 'member'; allow: string; deny: string },
  ) {
    return this.channelsService.updatePermissionOverwrite(channelId, user.id, targetId, body.targetType, body.allow, body.deny);
  }

  @Delete(':channelId/permissions/:targetId')
  @HttpCode(HttpStatus.OK)
  deletePermission(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
  ) {
    return this.channelsService.deletePermissionOverwrite(channelId, targetId, user.id);
  }
}
