import {
  Controller, Post, Get, Delete, Body, Param, Req, Res,
  UseGuards, HttpCode, HttpStatus, UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TwoFactorDto, VerifyEmailDto, ForgotPasswordDto, ResetPasswordDto } from './dto/two-factor.dto';
import { Public } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly supabaseService: SupabaseService,
  ) {}

  // ── REGISTER ────────────────────────────────────────────
  @Public()
  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Yeni kullanıcı kaydı' })
  async register(@Body() dto: RegisterDto, @Req() req: Request) {
    return this.authService.register(dto, req);
  }

  // ── LOGIN ───────────────────────────────────────────────
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Kullanıcı girişi' })
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.login(dto, req, res);
  }

  // ── LOGOUT ──────────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Mevcut oturumdan çıkış' })
  async logout(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response) {
    return this.authService.logout(user.sessionId, res);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tüm cihazlardan çıkış' })
  async logoutAll(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response) {
    return this.authService.logoutAll(user.id, res);
  }

  // ── REFRESH ─────────────────────────────────────────────
  @Public()
  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Access token yenile' })
  async refresh(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response) {
    return this.authService.refresh(user.id, user.sessionId, res);
  }

  // ── EMAIL VERIFICATION ──────────────────────────────────
  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'E-posta doğrula' })
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto.token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  @ApiOperation({ summary: 'E-posta doğrulama tekrar gönder' })
  async resendVerification(@CurrentUser() user: any) {
    return this.authService.resendVerification(user.id);
  }

  // ── PASSWORD RESET ──────────────────────────────────────
  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  @ApiOperation({ summary: 'Şifre sıfırlama e-postası gönder' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Şifreyi sıfırla' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.password);
  }

  // ── TWO-FACTOR ──────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Post('2fa/setup')
  @ApiOperation({ summary: '2FA kurulumunu başlat (QR kodu al)' })
  async setup2FA(@CurrentUser() user: any) {
    return this.authService.setup2FA(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '2FA TOTP kodu ile doğrula ve etkinleştir' })
  async confirm2FA(@CurrentUser() user: any, @Body() dto: TwoFactorDto) {
    return this.authService.confirm2FA(user.id, dto.code);
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '2FA devre dışı bırak' })
  async disable2FA(@CurrentUser() user: any, @Body() dto: TwoFactorDto) {
    return this.authService.disable2FA(user.id, dto.code);
  }

  // ── SESSIONS ────────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  @ApiOperation({ summary: 'Aktif oturumları listele' })
  async getSessions(@CurrentUser() user: any) {
    return this.authService.getSessions(user.id, user.sessionId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('sessions/:id')
  @ApiOperation({ summary: 'Belirli bir oturumu iptal et' })
  async revokeSession(@CurrentUser() user: any, @Param('id') sessionId: string) {
    return this.authService.revokeSession(user.id, sessionId, user.sessionId);
  }

  // ── SUPABASE AUTH SYNC ──────────────────────────────────
  @Public()
  @Post('supabase/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Supabase auth kaydını lokal kullanıcıyla eşle' })
  async supabaseSync(@Req() req: Request) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new UnauthorizedException('Token gerekli');

    const supabaseUser = await this.supabaseService.verifyToken(token);
    if (!supabaseUser?.email) throw new UnauthorizedException('Geçersiz Supabase token');

    return this.authService.syncSupabaseUser(supabaseUser.email, supabaseUser.user_metadata);
  }
}
