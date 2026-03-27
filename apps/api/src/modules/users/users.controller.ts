import {
  Controller, Get, Patch, Delete, Post, Body, Param,
  Query, UseGuards, UseInterceptors, UploadedFile,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiCookieAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto, UpdateProfileDto, UpdatePasswordDto, ChangeUsernameDto, ChangeEmailDto, UpdateShowcaseDto, SubmitVerificationDto } from './dto/update-user.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { StorageService } from '../storage/storage.service';
import { multerAvatarConfig } from '../storage/multer.config';

@ApiTags('Users')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly storageService: StorageService,
  ) {}

  // ── ME ──────────────────────────────────────────────────
  @Get('@me')
  @ApiOperation({ summary: 'Kendi profilini getir' })
  getMe(@CurrentUser() user: any) {
    return this.usersService.getMe(user.id);
  }

  @Patch('@me')
  @ApiOperation({ summary: 'Kullanıcı bilgilerini güncelle' })
  updateMe(@CurrentUser() user: any, @Body() dto: UpdateUserDto) {
    return this.usersService.updateUser(user.id, dto);
  }

  @Patch('@me/profile')
  @ApiOperation({ summary: 'Profil detaylarını güncelle' })
  updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch('@me/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Şifreyi güncelle' })
  updatePassword(@CurrentUser() user: any, @Body() dto: UpdatePasswordDto) {
    return this.usersService.updatePassword(user.id, dto);
  }

  @Patch('@me/username')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kullanıcı adını değiştir' })
  changeUsername(@CurrentUser() user: any, @Body() dto: ChangeUsernameDto) {
    return this.usersService.changeUsername(user.id, dto);
  }

  @Patch('@me/email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'E-posta adresini değiştir' })
  changeEmail(@CurrentUser() user: any, @Body() dto: ChangeEmailDto) {
    return this.usersService.changeEmail(user.id, dto);
  }

  @Post('@me/avatar')
  @UseInterceptors(FileInterceptor('file', multerAvatarConfig))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Avatar yükle (max 8MB, image/*)' })
  async uploadAvatar(@CurrentUser() user: any, @UploadedFile() file: Express.Multer.File) {
    const url = await this.storageService.uploadAvatar(user.id, file);
    return this.usersService.updateAvatar(user.id, url);
  }

  @Post('@me/banner')
  @UseInterceptors(FileInterceptor('file', multerAvatarConfig))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Profil banner yükle (premium gerekli)' })
  async uploadBanner(@CurrentUser() user: any, @UploadedFile() file: Express.Multer.File) {
    const url = await this.storageService.uploadBanner(user.id, file);
    return this.usersService.updateBanner(user.id, url);
  }

  @Delete('@me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Hesabı sil (soft delete)' })
  deleteAccount(@CurrentUser() user: any, @Body('password') password: string) {
    return this.usersService.deleteAccount(user.id, password);
  }

  @Get('@me/entitlements')
  @ApiOperation({ summary: 'Sahip olunan kozmetikler ve ödüller' })
  getEntitlements(@CurrentUser() user: any) {
    return this.usersService.getUserEntitlements(user.id);
  }

  @Get('@me/showcase')
  @ApiOperation({ summary: 'Profil showcase ayarlarını getir' })
  getMyShowcase(@CurrentUser() user: any) {
    return this.usersService.getShowcase(user.id);
  }

  @Patch('@me/showcase')
  @ApiOperation({ summary: 'Profil showcase güncelle' })
  updateShowcase(@CurrentUser() user: any, @Body() body: UpdateShowcaseDto) {
    return this.usersService.updateShowcase(user.id, body);
  }

  // ── VERIFICATION REQUESTS ───────────────────────────────
  @Post('@me/verification')
  @ApiOperation({ summary: 'Doğrulama başvurusu gönder' })
  submitVerification(@CurrentUser() user: any, @Body() dto: SubmitVerificationDto) {
    return this.usersService.submitVerificationRequest(user.id, dto);
  }

  @Get('@me/verification')
  @ApiOperation({ summary: 'Doğrulama başvurularımı getir' })
  getMyVerifications(@CurrentUser() user: any) {
    return this.usersService.getMyVerificationRequests(user.id);
  }

  @Delete('@me/verification/:id')
  @ApiOperation({ summary: 'Bekleyen doğrulama başvurusunu geri çek' })
  withdrawVerification(@CurrentUser() user: any, @Param('id') id: string) {
    return this.usersService.withdrawVerificationRequest(id, user.id);
  }

  // ── PUBLIC PROFILES ─────────────────────────────────────
  @Get('search')
  @ApiOperation({ summary: 'Kullanıcı ara' })
  searchUsers(@Query('q') query: string, @Query('limit') limit?: string) {
    return this.usersService.searchUsers(query, limit ? parseInt(limit, 10) : 10);
  }

  @Get('username/:username')
  @ApiOperation({ summary: 'Kullanıcı adına göre public profil getir' })
  getByUsername(@Param('username') username: string, @CurrentUser() user: any) {
    return this.usersService.getPublicProfileByUsername(username, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: "Kullanıcı profilini ID'ye göre getir" })
  getUserById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.getUserById(id, user.id);
  }

  @Get(':id/profile')
  @ApiOperation({ summary: 'Public profil + kozmetik bilgisi' })
  getPublicProfile(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.getPublicProfile(id, user.id);
  }
}
