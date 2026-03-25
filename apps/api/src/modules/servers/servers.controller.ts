import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, UseInterceptors, UploadedFile, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { ServersService } from './servers.service';
import {
  CreateServerDto, UpdateServerDto, CreateRoleDto, UpdateRoleDto, CreateInviteDto,
} from './dto/server.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { multerAvatarConfig } from '../storage/multer.config';

@ApiTags('Servers')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('servers')
export class ServersController {
  constructor(private readonly serversService: ServersService) {}

  @Post()
  @ApiOperation({ summary: 'Yeni sunucu oluştur' })
  create(@CurrentUser() user: any, @Body() dto: CreateServerDto) {
    return this.serversService.createServer(user.id, dto);
  }

  @Get('@me')
  @ApiOperation({ summary: 'Üyesi olduğum sunucular' })
  getMyServers(@CurrentUser() user: any) {
    return this.serversService.getUserServers(user.id);
  }

  @Get(':serverId')
  @ApiOperation({ summary: 'Sunucu detayları' })
  getServer(@Param('serverId', ParseUUIDPipe) serverId: string, @CurrentUser() user: any) {
    return this.serversService.getServer(serverId, user.id);
  }

  @Patch(':serverId')
  @ApiOperation({ summary: 'Sunucu bilgilerini güncelle' })
  updateServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateServerDto,
  ) {
    return this.serversService.updateServer(serverId, user.id, dto);
  }

  @Post(':serverId/icon')
  @UseInterceptors(FileInterceptor('file', multerAvatarConfig))
  @ApiOperation({ summary: 'Sunucu ikonunu güncelle' })
  updateIcon(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.serversService.updateServerIcon(serverId, user.id, file);
  }

  @Delete(':serverId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sunucuyu sil (sadece sahip)' })
  deleteServer(@Param('serverId', ParseUUIDPipe) serverId: string, @CurrentUser() user: any) {
    return this.serversService.deleteServer(serverId, user.id);
  }

  @Delete(':serverId/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sunucudan ayrıl' })
  leaveServer(@Param('serverId', ParseUUIDPipe) serverId: string, @CurrentUser() user: any) {
    return this.serversService.leaveServer(serverId, user.id);
  }

  // ── MEMBERS ─────────────────────────────────────────────
  @Get(':serverId/members')
  getMembers(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.serversService.getMembers(serverId, user.id, limit ? +limit : 50, cursor);
  }

  @Delete(':serverId/members/:targetId')
  @HttpCode(HttpStatus.OK)
  kickMember(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
    @Body('reason') reason?: string,
  ) {
    return this.serversService.kickMember(serverId, targetId, user.id, reason);
  }

  @Patch(':serverId/members/:targetId/nick')
  updateNick(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
    @Body('nick') nick: string | null,
  ) {
    return this.serversService.updateMemberNick(serverId, targetId, user.id, nick);
  }

  // ── BANS ────────────────────────────────────────────────
  @Get(':serverId/bans')
  getBans(@Param('serverId', ParseUUIDPipe) serverId: string, @CurrentUser() user: any) {
    return this.serversService.getBans(serverId, user.id);
  }

  @Post(':serverId/bans/:targetId')
  banMember(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
    @Body('reason') reason?: string,
  ) {
    return this.serversService.banMember(serverId, targetId, user.id, reason);
  }

  @Delete(':serverId/bans/:targetId')
  @HttpCode(HttpStatus.OK)
  unbanMember(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.unbanMember(serverId, targetId, user.id);
  }

  // ── ROLES ────────────────────────────────────────────────
  @Post(':serverId/roles')
  createRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateRoleDto,
  ) {
    return this.serversService.createRole(serverId, user.id, dto);
  }

  @Patch(':serverId/roles/:roleId')
  updateRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.serversService.updateRole(serverId, roleId, user.id, dto);
  }

  @Delete(':serverId/roles/:roleId')
  @HttpCode(HttpStatus.OK)
  deleteRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.deleteRole(serverId, roleId, user.id);
  }

  @Post(':serverId/members/:targetId/roles/:roleId')
  assignRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.assignRole(serverId, targetId, roleId, user.id);
  }

  @Delete(':serverId/members/:targetId/roles/:roleId')
  @HttpCode(HttpStatus.OK)
  removeRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('targetId', ParseUUIDPipe) targetId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.removeRole(serverId, targetId, roleId, user.id);
  }

  // ── INVITES ─────────────────────────────────────────────
  @Post(':serverId/channels/:channelId/invites')
  createInvite(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateInviteDto,
  ) {
    return this.serversService.createInvite(serverId, channelId, user.id, dto);
  }

  @Post('join/:code')
  @HttpCode(HttpStatus.OK)
  joinByInvite(@Param('code') code: string, @CurrentUser() user: any) {
    return this.serversService.joinByInvite(code, user.id);
  }
}
