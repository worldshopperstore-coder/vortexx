import {
  Controller, Get, Post, Patch, Delete, Param, Query, Body,
  UseGuards, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InternalNoteService } from './internal-note.service';

@Controller('admin/notes')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'SUPPORT', 'TRUST_SAFETY')
export class InternalNoteController {
  constructor(private readonly noteService: InternalNoteService) {}

  @Get(':targetType/:targetId')
  @RequirePermissions('VIEW_DASHBOARD')
  async getNotes(
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return { data: await this.noteService.getNotes(targetType, targetId, page, limit) };
  }

  @Post(':targetType/:targetId')
  @RequirePermissions('MANAGE_USERS')
  async createNote(
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
    @Body('content') content: string,
    @CurrentUser('id') authorId: string,
  ) {
    return { data: await this.noteService.createNote(targetType, targetId, content, authorId) };
  }

  @Patch(':noteId')
  @RequirePermissions('MANAGE_USERS')
  async updateNote(
    @Param('noteId') noteId: string,
    @Body('content') content: string,
    @CurrentUser('id') authorId: string,
  ) {
    return { data: await this.noteService.updateNote(noteId, content, authorId) };
  }

  @Delete(':noteId')
  @RequirePermissions('MANAGE_USERS')
  async deleteNote(@Param('noteId') noteId: string) {
    return { data: await this.noteService.deleteNote(noteId) };
  }
}
