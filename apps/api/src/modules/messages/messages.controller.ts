import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, UseInterceptors, UploadedFiles, ParseUUIDPipe,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto, UpdateMessageDto, AddReactionDto } from './dto/message.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { multerAttachmentConfig } from '../storage/multer.config';

@ApiTags('Messages')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('channels/:channelId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  getMessages(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
    @Query('after') after?: string,
  ) {
    return this.messagesService.getMessages(channelId, user.id, limit ? +limit : 50, before, after);
  }

  @Post()
  @UseInterceptors(FilesInterceptor('files', 10, multerAttachmentConfig))
  sendMessage(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateMessageDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    return this.messagesService.sendMessage(channelId, user.id, dto, files);
  }

  @Patch(':messageId')
  editMessage(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateMessageDto,
  ) {
    return this.messagesService.editMessage(messageId, user.id, dto);
  }

  @Delete(':messageId')
  @HttpCode(HttpStatus.OK)
  deleteMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: any,
  ) {
    return this.messagesService.deleteMessage(messageId, user.id);
  }

  // ── REACTIONS ────────────────────────────────────────────
  @Post(':messageId/reactions/:emoji')
  @HttpCode(HttpStatus.OK)
  addReaction(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Param('emoji') emoji: string,
    @CurrentUser() user: any,
  ) {
    return this.messagesService.addReaction(messageId, user.id, decodeURIComponent(emoji));
  }

  @Delete(':messageId/reactions/:emoji')
  @HttpCode(HttpStatus.OK)
  removeReaction(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Param('emoji') emoji: string,
    @CurrentUser() user: any,
  ) {
    return this.messagesService.removeReaction(messageId, user.id, decodeURIComponent(emoji));
  }

  // ── PINS ─────────────────────────────────────────────────
  @Get('pins')
  getPinnedMessages(@Param('channelId', ParseUUIDPipe) channelId: string, @CurrentUser() user: any) {
    return this.messagesService.getPinnedMessages(channelId, user.id);
  }

  @Post(':messageId/pin')
  @HttpCode(HttpStatus.OK)
  pinMessage(@Param('messageId', ParseUUIDPipe) messageId: string, @CurrentUser() user: any) {
    return this.messagesService.pinMessage(messageId, user.id);
  }

  @Delete(':messageId/pin')
  @HttpCode(HttpStatus.OK)
  unpinMessage(@Param('messageId', ParseUUIDPipe) messageId: string, @CurrentUser() user: any) {
    return this.messagesService.unpinMessage(messageId, user.id);
  }

  // ── SEARCH ───────────────────────────────────────────────
  @Get('search')
  searchMessages(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: any,
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ) {
    return this.messagesService.searchMessages(channelId, user.id, query, limit ? +limit : 25);
  }
}
