import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, UseInterceptors, UploadedFile, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { ServersService } from './servers.service';
import {
  CreateServerDto, UpdateServerDto, CreateRoleDto, UpdateRoleDto, CreateInviteDto, CreateChannelDto, UpdateChannelDto, CreateCategoryDto, UpdateCategoryDto, DiscoverServersDto,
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

  // ── DISCOVERY ────────────────────────────────────────────
  @Get('discover')
  @ApiOperation({ summary: 'Keşfedilebilir sunucuları listele' })
  discoverServers(@CurrentUser() user: any, @Query() dto: DiscoverServersDto) {
    return this.serversService.discoverServers(dto, user.id);
  }

  @Get('discover/categories')
  @ApiOperation({ summary: 'Keşif kategori listesi' })
  getDiscoverCategories() {
    return this.serversService.getDiscoverCategories();
  }

  @Post('discover/:serverId/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Keşfedilen sunucuya katıl' })
  joinDiscoveredServer(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.joinDiscoveredServer(serverId, user.id);
  }

  @Get('@me')
  @ApiOperation({ summary: 'Üyesi olduğum sunucular' })
  getMyServers(@CurrentUser() user: any) {
    return this.serversService.getUserServers(user.id);
  }

  @Get(':serverId')
  @ApiOperation({ summary: 'Sunucu detayları' })
  getServer(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.getServer(serverId, user.id);
  }

  @Patch(':serverId')
  @ApiOperation({ summary: 'Sunucu bilgilerini güncelle' })
  updateServer(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateServerDto,
  ) {
    return this.serversService.updateServer(serverId, user.id, dto);
  }

  @Post(':serverId/icon')
  @UseInterceptors(FileInterceptor('file', multerAvatarConfig))
  @ApiOperation({ summary: 'Sunucu ikonunu güncelle' })
  updateIcon(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.serversService.updateServerIcon(serverId, user.id, file);
  }

  @Delete(':serverId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sunucuyu sil (sadece sahip)' })
  deleteServer(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.deleteServer(serverId, user.id);
  }

  @Delete(':serverId/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sunucudan ayrıl' })
  leaveServer(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.leaveServer(serverId, user.id);
  }

  // ── CHANNELS ────────────────────────────────────────────
  @Post(':serverId/channels')
  @ApiOperation({ summary: 'Yeni kanal oluştur' })
  createChannel(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateChannelDto,
  ) {
    return this.serversService.createChannel(serverId, user.id, dto);
  }

  @Delete(':serverId/channels/:channelId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kanal sil' })
  deleteChannel(
    @Param('serverId') serverId: string,
    @Param('channelId') channelId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.deleteChannel(serverId, channelId, user.id);
  }

  @Patch(':serverId/channels/:channelId')
  @ApiOperation({ summary: 'Kanal güncelle' })
  updateChannel(
    @Param('serverId') serverId: string,
    @Param('channelId') channelId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateChannelDto,
  ) {
    return this.serversService.updateChannel(serverId, channelId, user.id, dto);
  }

  // ── CATEGORIES ──────────────────────────────────────────
  @Post(':serverId/categories')
  @ApiOperation({ summary: 'Kategori oluştur' })
  createCategory(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateCategoryDto,
  ) {
    return this.serversService.createCategory(serverId, user.id, dto);
  }

  @Patch(':serverId/categories/:categoryId')
  @ApiOperation({ summary: 'Kategori güncelle' })
  updateCategory(
    @Param('serverId') serverId: string,
    @Param('categoryId') categoryId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.serversService.updateCategory(serverId, categoryId, user.id, dto);
  }

  @Delete(':serverId/categories/:categoryId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kategori sil' })
  deleteCategory(
    @Param('serverId') serverId: string,
    @Param('categoryId') categoryId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.deleteCategory(serverId, categoryId, user.id);
  }

  // ── MEMBERS ─────────────────────────────────────────────
  @Get(':serverId/members')
  getMembers(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.serversService.getMembers(serverId, user.id, limit ? +limit : 50, cursor);
  }

  @Delete(':serverId/members/:targetId')
  @HttpCode(HttpStatus.OK)
  kickMember(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
    @Body('reason') reason?: string,
  ) {
    return this.serversService.kickMember(serverId, targetId, user.id, reason);
  }

  @Patch(':serverId/members/:targetId/nick')
  updateNick(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
    @Body('nick') nick: string | null,
  ) {
    return this.serversService.updateMemberNick(serverId, targetId, user.id, nick);
  }

  // ── BANS ────────────────────────────────────────────────
  @Get(':serverId/bans')
  getBans(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.getBans(serverId, user.id);
  }

  @Post(':serverId/bans/:targetId')
  banMember(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
    @Body('reason') reason?: string,
  ) {
    return this.serversService.banMember(serverId, targetId, user.id, reason);
  }

  @Delete(':serverId/bans/:targetId')
  @HttpCode(HttpStatus.OK)
  unbanMember(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.unbanMember(serverId, targetId, user.id);
  }

  // ── ROLES ────────────────────────────────────────────────
  @Post(':serverId/roles')
  createRole(
    @Param('serverId') serverId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateRoleDto,
  ) {
    return this.serversService.createRole(serverId, user.id, dto);
  }

  @Patch(':serverId/roles/:roleId')
  updateRole(
    @Param('serverId') serverId: string,
    @Param('roleId') roleId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.serversService.updateRole(serverId, roleId, user.id, dto);
  }

  @Delete(':serverId/roles/:roleId')
  @HttpCode(HttpStatus.OK)
  deleteRole(
    @Param('serverId') serverId: string,
    @Param('roleId') roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.deleteRole(serverId, roleId, user.id);
  }

  @Post(':serverId/members/:targetId/roles/:roleId')
  assignRole(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @Param('roleId') roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.assignRole(serverId, targetId, roleId, user.id);
  }

  @Delete(':serverId/members/:targetId/roles/:roleId')
  @HttpCode(HttpStatus.OK)
  removeRole(
    @Param('serverId') serverId: string,
    @Param('targetId') targetId: string,
    @Param('roleId') roleId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.removeRole(serverId, targetId, roleId, user.id);
  }

  // ── INVITES ─────────────────────────────────────────────
  @Get(':serverId/invites')
  @ApiOperation({ summary: 'Sunucu davetlerini listele' })
  getInvites(@Param('serverId') serverId: string, @CurrentUser() user: any) {
    return this.serversService.getInvites(serverId, user.id);
  }

  @Post(':serverId/channels/:channelId/invites')
  createInvite(
    @Param('serverId') serverId: string,
    @Param('channelId') channelId: string,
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

  @Delete(':serverId/invites/:inviteId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Daveti iptal et' })
  revokeInvite(
    @Param('serverId') serverId: string,
    @Param('inviteId') inviteId: string,
    @CurrentUser() user: any,
  ) {
    return this.serversService.revokeInvite(serverId, inviteId, user.id);
  }

  @Get('invite-preview/:code')
  @ApiOperation({ summary: 'Davet önizleme (public)' })
  getInvitePreview(@Param('code') code: string) {
    return this.serversService.getInvitePreview(code);
  }
}
