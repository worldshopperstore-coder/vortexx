import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, HttpCode, HttpStatus, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { DmService } from './dm.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('DM')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('dm')
export class DmController {
  constructor(private readonly dmService: DmService) {}

  @Get()
  getDMRooms(@CurrentUser() user: any) { return this.dmService.getDMRooms(user.id); }

  @Post('@me/:targetId')
  openDM(@CurrentUser() user: any, @Param('targetId', ParseUUIDPipe) targetId: string) {
    return this.dmService.getOrCreateDMRoom(user.id, targetId);
  }

  @Post('group')
  createGroup(
    @CurrentUser() user: any,
    @Body('memberIds') memberIds: string[],
    @Body('name') name?: string,
  ) { return this.dmService.createGroupDM(user.id, memberIds, name); }

  @Get(':roomId/messages')
  getMessages(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) { return this.dmService.getDMMessages(roomId, user.id, limit ? +limit : 50, before); }

  @Post(':roomId/messages')
  sendMessage(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @CurrentUser() user: any,
    @Body('content') content: string,
  ) { return this.dmService.sendDMMessage(roomId, user.id, content); }

  @Delete(':roomId/messages/:messageId')
  @HttpCode(HttpStatus.OK)
  deleteMessage(@Param('messageId', ParseUUIDPipe) messageId: string, @CurrentUser() user: any) {
    return this.dmService.deleteDMMessage(messageId, user.id);
  }

  @Delete(':roomId')
  @HttpCode(HttpStatus.OK)
  closeRoom(@Param('roomId', ParseUUIDPipe) roomId: string, @CurrentUser() user: any) {
    return this.dmService.closeDMRoom(roomId, user.id);
  }
}
