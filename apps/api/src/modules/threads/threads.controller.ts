import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ThreadsService } from './threads.service';
import { CreateThreadDto, UpdateThreadDto, CreateThreadMessageDto } from './dto/thread.dto';
import type { Request } from 'express';

@Controller()
@UseGuards(JwtAuthGuard)
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  // ── Channel-scoped ────────────────────────────────────
  @Post('channels/:channelId/threads')
  createThread(
    @Param('channelId') channelId: string,
    @Body() dto: CreateThreadDto,
    @Req() req: Request,
  ) {
    return this.threadsService.createThread(channelId, (req as any).user.sub, dto);
  }

  @Get('channels/:channelId/threads')
  getThreads(
    @Param('channelId') channelId: string,
    @Query('includeArchived') includeArchived?: string,
  ) {
    return this.threadsService.getThreads(channelId, includeArchived === 'true');
  }

  // ── Thread-scoped ─────────────────────────────────────
  @Get('threads/:threadId')
  getThread(@Param('threadId') threadId: string) {
    return this.threadsService.getThread(threadId);
  }

  @Patch('threads/:threadId')
  updateThread(
    @Param('threadId') threadId: string,
    @Body() dto: UpdateThreadDto,
    @Req() req: Request,
  ) {
    return this.threadsService.updateThread(threadId, (req as any).user.sub, dto);
  }

  @Post('threads/:threadId/archive')
  archiveThread(
    @Param('threadId') threadId: string,
    @Req() req: Request,
  ) {
    return this.threadsService.archiveThread(threadId, (req as any).user.sub);
  }

  @Delete('threads/:threadId')
  deleteThread(
    @Param('threadId') threadId: string,
    @Req() req: Request,
  ) {
    return this.threadsService.deleteThread(threadId, (req as any).user.sub);
  }

  // ── Thread messages ───────────────────────────────────
  @Get('threads/:threadId/messages')
  getThreadMessages(
    @Param('threadId') threadId: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    return this.threadsService.getThreadMessages(
      threadId,
      limit ? parseInt(limit) : undefined,
      before,
    );
  }

  @Post('threads/:threadId/messages')
  sendThreadMessage(
    @Param('threadId') threadId: string,
    @Body() dto: CreateThreadMessageDto,
    @Req() req: Request,
  ) {
    return this.threadsService.sendThreadMessage(threadId, (req as any).user.sub, dto);
  }
}
