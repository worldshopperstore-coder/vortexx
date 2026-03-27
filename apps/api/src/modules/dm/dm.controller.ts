import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, UseInterceptors, UploadedFiles, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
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
  openDM(@CurrentUser() user: any, @Param('targetId') targetId: string) {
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
    @Param('roomId') roomId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) { return this.dmService.getDMMessages(roomId, user.id, limit ? +limit : 50, before); }

  @Post(':roomId/messages')
  @UseInterceptors(FilesInterceptor('files', 10))
  sendMessage(
    @Param('roomId') roomId: string,
    @CurrentUser() user: any,
    @Body('content') content: string,
    @UploadedFiles() files?: Express.Multer.File[],
  ) { return this.dmService.sendDMMessage(roomId, user.id, content, files); }

  @Patch(':roomId/messages/:messageId')
  editMessage(
    @Param('messageId') messageId: string,
    @CurrentUser() user: any,
    @Body('content') content: string,
  ) { return this.dmService.editDMMessage(messageId, user.id, content); }

  @Delete(':roomId/messages/:messageId')
  @HttpCode(HttpStatus.OK)
  deleteMessage(@Param('messageId') messageId: string, @CurrentUser() user: any) {
    return this.dmService.deleteDMMessage(messageId, user.id);
  }

  // ── Group DM Management ────────────────────────────────
  @Post(':roomId/members/:targetId')
  addMember(
    @Param('roomId') roomId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
  ) { return this.dmService.addGroupMember(roomId, user.id, targetId); }

  @Delete(':roomId/members/:targetId')
  @HttpCode(HttpStatus.OK)
  removeMember(
    @Param('roomId') roomId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
  ) { return this.dmService.removeGroupMember(roomId, user.id, targetId); }

  @Patch(':roomId')
  updateGroup(
    @Param('roomId') roomId: string,
    @CurrentUser() user: any,
    @Body('name') name: string,
  ) { return this.dmService.updateGroupName(roomId, user.id, name); }

  @Post(':roomId/leave')
  @HttpCode(HttpStatus.OK)
  leaveGroup(@Param('roomId') roomId: string, @CurrentUser() user: any) {
    return this.dmService.leaveGroup(roomId, user.id);
  }

  // ── Read Status ────────────────────────────────────────
  @Post(':roomId/read')
  @HttpCode(HttpStatus.OK)
  markRead(@Param('roomId') roomId: string, @CurrentUser() user: any) {
    return this.dmService.markRead(roomId, user.id);
  }

  @Delete(':roomId')
  @HttpCode(HttpStatus.OK)
  closeRoom(@Param('roomId') roomId: string, @CurrentUser() user: any) {
    return this.dmService.closeDMRoom(roomId, user.id);
  }
}
