import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { authenticator } from 'otplib';
import { toDataURL } from 'qrcode';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt.strategy';
import { Request, Response } from 'express';

const ARGON2_OPTIONS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4,
};

const ACCESS_TOKEN_TTL = 15 * 60;        // 15 dakika (saniye)
const REFRESH_TOKEN_TTL = 30 * 24 * 3600; // 30 gün (saniye)
const SESSION_LIMIT = 10;                 // Kullanıcı başına max aktif oturum

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ─────────────────────────────────────────────────────────
  // REGISTER
  // ─────────────────────────────────────────────────────────
  async register(dto: RegisterDto, req: Request) {
    // Unique checks
    const [emailExists, usernameExists] = await Promise.all([
      this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } }),
      this.prisma.user.findUnique({ where: { username: dto.username.toLowerCase() } }),
    ]);

    if (emailExists) throw new ConflictException('Bu e-posta zaten kullanılıyor');
    if (usernameExists) throw new ConflictException('Bu kullanıcı adı zaten alınmış');

    const passwordHash = await argon2.hash(dto.password, ARGON2_OPTIONS);
    const tag = await this.generateUniqueTag(dto.username);
    const emailToken = randomBytes(32).toString('hex');

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        username: dto.username.toLowerCase(),
        displayName: dto.displayName,
        tag,
        passwordHash,
        profile: { create: {} },
        boostInventory: { create: { totalBoosts: 0, usedBoosts: 0 } },
        emailVerifications: {
          create: { token: await argon2.hash(emailToken, ARGON2_OPTIONS), expiresAt: new Date(Date.now() + 86400_000) },
        },
      },
      select: { id: true, email: true, username: true, displayName: true, tag: true, premiumTier: true },
    });

    // TODO: email gönder (emailToken ile)

    return { user, message: 'Kayıt başarılı. Lütfen e-postanızı doğrulayın.' };
  }

  // ─────────────────────────────────────────────────────────
  // LOGIN
  // ─────────────────────────────────────────────────────────
  async login(dto: LoginDto, req: Request, res: Response) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { twoFactorAuth: true },
    });

    let passwordValid = false;
    if (user?.passwordHash) {
      try {
        passwordValid = await argon2.verify(user.passwordHash, dto.password);
      } catch {
        passwordValid = false;
      }
    }

    if (!user || !passwordValid) {
      throw new UnauthorizedException('E-posta veya şifre hatalı');
    }

    if (user.isDisabled) throw new ForbiddenException('Hesabınız devre dışı bırakıldı');

    // 2FA kontrolü
    if (user.twoFactorAuth?.isEnabled) {
      if (!dto.totpCode) {
        return { requiresTwoFactor: true };
      }
      const valid = authenticator.check(dto.totpCode, user.twoFactorAuth.secret);
      if (!valid) throw new UnauthorizedException('Geçersiz 2FA kodu');
    }

    // Oturum limiti kontrolü — en eski oturumu iptal et
    const sessionCount = await this.prisma.session.count({
      where: { userId: user.id, isRevoked: false, expiresAt: { gt: new Date() } },
    });
    if (sessionCount >= SESSION_LIMIT) {
      await this.prisma.session.updateMany({
        where: { userId: user.id, isRevoked: false },
        data: { isRevoked: true },
      });
    }

    return this.createSessionAndSetCookies(user.id, req, res);
  }

  // ─────────────────────────────────────────────────────────
  // REFRESH
  // ─────────────────────────────────────────────────────────
  async refresh(userId: string, sessionId: string, res: Response) {
    const session = await this.prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.isRevoked) throw new UnauthorizedException('Oturum geçersiz');

    const accessToken = this.signAccessToken({ sub: userId, sessionId });
    this.setAccessTokenCookie(res, accessToken);

    return { accessToken };
  }

  // ─────────────────────────────────────────────────────────
  // LOGOUT
  // ─────────────────────────────────────────────────────────
  async logout(sessionId: string, res: Response) {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });

    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { message: 'Çıkış yapıldı' };
  }

  async logoutAll(userId: string, res: Response) {
    await this.prisma.session.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { message: 'Tüm cihazlardan çıkış yapıldı' };
  }

  // ─────────────────────────────────────────────────────────
  // EMAIL VERIFICATION
  // ─────────────────────────────────────────────────────────
  async verifyEmail(token: string) {
    // Find by token (check all non-used within 24h)
    const verifications = await this.prisma.emailVerification.findMany({
      where: { usedAt: null, expiresAt: { gt: new Date() } },
      include: { user: { select: { id: true, isVerified: true } } },
    });

    for (const v of verifications) {
      if (await argon2.verify(v.token, token)) {
        await this.prisma.emailVerification.update({ where: { id: v.id }, data: { usedAt: new Date() } });
        await this.prisma.user.update({ where: { id: v.userId }, data: { emailVerified: true } });
        return { message: 'E-posta doğrulandı' };
      }
    }

    throw new BadRequestException('Geçersiz veya süresi dolmuş doğrulama bağlantısı');
  }

  // ─────────────────────────────────────────────────────────
  // RESEND VERIFICATION
  // ─────────────────────────────────────────────────────────
  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, emailVerified: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    if (user.emailVerified) throw new BadRequestException('E-posta zaten doğrulanmış');

    // Rate limit: max 1 per 2 minutes
    const recent = await this.prisma.emailVerification.findFirst({
      where: { userId, createdAt: { gt: new Date(Date.now() - 120_000) } },
    });
    if (recent) throw new BadRequestException('Lütfen 2 dakika bekleyin');

    const emailToken = randomBytes(32).toString('hex');
    await this.prisma.emailVerification.create({
      data: {
        userId,
        token: await argon2.hash(emailToken, ARGON2_OPTIONS),
        expiresAt: new Date(Date.now() + 86400_000),
      },
    });

    // TODO: e-posta gönder (emailToken ile)

    return { message: 'Doğrulama e-postası tekrar gönderildi' };
  }

  // ─────────────────────────────────────────────────────────
  // PASSWORD RESET
  // ─────────────────────────────────────────────────────────
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always succeed — prevent email enumeration
    if (!user) return { message: 'Şifre sıfırlama e-postası gönderildi' };

    const token = randomBytes(32).toString('hex');
    const hash = await argon2.hash(token, ARGON2_OPTIONS);

    await this.prisma.passwordReset.create({
      data: { userId: user.id, token: hash, expiresAt: new Date(Date.now() + 3600_000) },
    });

    // TODO: e-posta gönder

    return { message: 'Şifre sıfırlama e-postası gönderildi' };
  }

  async resetPassword(token: string, newPassword: string) {
    const resets = await this.prisma.passwordReset.findMany({
      where: { usedAt: null, expiresAt: { gt: new Date() } },
    });

    for (const reset of resets) {
      if (await argon2.verify(reset.token, token)) {
        const passwordHash = await argon2.hash(newPassword, ARGON2_OPTIONS);
        await this.prisma.passwordReset.update({ where: { id: reset.id }, data: { usedAt: new Date() } });
        await this.prisma.user.update({ where: { id: reset.userId }, data: { passwordHash } });
        // Revoke all sessions for security
        await this.prisma.session.updateMany({ where: { userId: reset.userId }, data: { isRevoked: true } });
        return { message: 'Şifre başarıyla güncellendi. Lütfen tekrar giriş yapın.' };
      }
    }

    throw new BadRequestException('Geçersiz veya süresi dolmuş sıfırlama bağlantısı');
  }

  // ─────────────────────────────────────────────────────────
  // TWO-FACTOR AUTH
  // ─────────────────────────────────────────────────────────
  async setup2FA(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { email: true, username: true } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const existing = await this.prisma.twoFactorAuth.findUnique({ where: { userId } });
    if (existing?.isEnabled) throw new ConflictException('2FA zaten etkin');

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'Vortex', secret);
    const qrDataUrl = await toDataURL(otpauthUrl);

    await this.prisma.twoFactorAuth.upsert({
      where: { userId },
      create: { userId, secret, isEnabled: false },
      update: { secret, isEnabled: false },
    });

    return { secret, qrDataUrl };
  }

  async confirm2FA(userId: string, code: string) {
    const tfa = await this.prisma.twoFactorAuth.findUnique({ where: { userId } });
    if (!tfa) throw new NotFoundException('2FA kurulumu bulunamadı');

    const valid = authenticator.check(code, tfa.secret);
    if (!valid) throw new UnauthorizedException('Geçersiz TOTP kodu');

    const backupCodes = Array.from({ length: 10 }, () => randomBytes(5).toString('hex'));
    const hashedCodes = await Promise.all(backupCodes.map((c) => argon2.hash(c, ARGON2_OPTIONS)));

    await this.prisma.twoFactorAuth.update({
      where: { id: tfa.id },
      data: { isEnabled: true, recoveryCodes: JSON.stringify(hashedCodes) },
    });

    return { message: '2FA etkinleştirildi', backupCodes };
  }

  async disable2FA(userId: string, code: string) {
    const tfa = await this.prisma.twoFactorAuth.findUnique({ where: { userId } });
    if (!tfa?.isEnabled) throw new BadRequestException('2FA zaten devre dışı');

    const valid = authenticator.check(code, tfa.secret);
    if (!valid) throw new UnauthorizedException('Geçersiz TOTP kodu');

    await this.prisma.twoFactorAuth.update({
      where: { id: tfa.id },
      data: { isEnabled: false, secret: '', recoveryCodes: '[]' },
    });

    return { message: '2FA devre dışı bırakıldı' };
  }

  // ─────────────────────────────────────────────────────────
  // SESSIONS
  // ─────────────────────────────────────────────────────────
  async getSessions(userId: string, currentSessionId: string) {
    const sessions = await this.prisma.session.findMany({
      where: { userId, isRevoked: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, deviceInfo: true, ipAddress: true, userAgent: true,
        createdAt: true, expiresAt: true,
      },
    });

    return sessions.map((s) => ({ ...s, isCurrent: s.id === currentSessionId }));
  }

  async revokeSession(userId: string, sessionId: string, currentSessionId: string) {
    const session = await this.prisma.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new NotFoundException('Oturum bulunamadı');
    if (sessionId === currentSessionId) throw new BadRequestException('Aktif oturumu bu yöntemle iptal edemezsiniz');

    await this.prisma.session.update({ where: { id: sessionId }, data: { isRevoked: true } })
    return { message: 'Oturum iptal edildi' };
  }

  // ─────────────────────────────────────────────────────────
  // SUPABASE SYNC
  // ─────────────────────────────────────────────────────────
  async syncSupabaseUser(email: string, metadata: Record<string, any> = {}) {
    const normalEmail = email.toLowerCase();

    let user = await this.prisma.user.findUnique({ where: { email: normalEmail } });

    if (!user) {
      const username = metadata.username ?? email.split('@')[0];
      const tag = await this.generateUniqueTag(username);

      user = await this.prisma.user.create({
        data: {
          email: normalEmail,
          username: username.toLowerCase(),
          displayName: metadata.displayName ?? username,
          tag,
          passwordHash: '', // Supabase manages auth
          emailVerified: true, // Supabase already verified email
        },
      });

      await this.prisma.profile.create({ data: { userId: user.id } });
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        tag: user.tag,
        avatarKey: user.avatarKey,
        premiumTier: user.premiumTier,
        isVerified: user.isVerified,
      },
    };
  }

  // ─────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────
  private async createSessionAndSetCookies(userId: string, req: Request, res: Response) {
    const userAgent = req.headers['user-agent'] ?? 'Unknown';
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.socket.remoteAddress ?? '0.0.0.0';
    const deviceInfo = this.parseDeviceName(userAgent);

    // Create session placeholder first
    const session = await this.prisma.session.create({
      data: {
        userId,
        refreshToken: randomBytes(40).toString('hex'), // placeholder, updated below
        deviceInfo,
        userAgent,
        ipAddress,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL * 1000),
      },
    });

    const accessToken = this.signAccessToken({ sub: userId, sessionId: session.id });
    const refreshToken = this.signRefreshToken({ sub: userId, sessionId: session.id });

    // Store actual JWT refresh token
    await this.prisma.session.update({
      where: { id: session.id },
      data: { refreshToken },
    });

    this.setAccessTokenCookie(res, accessToken);
    this.setRefreshTokenCookie(res, refreshToken);

    // Update lastSeen
    await this.prisma.user.update({ where: { id: userId }, data: { lastSeen: new Date() } });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, username: true, displayName: true, tag: true,
        avatarKey: true, premiumTier: true, isVerified: true, emailVerified: true,
        status: true, statusMessage: true, bannerKey: true, accentColor: true,
      },
    });

    return { user, accessToken, refreshToken };
  }

  private signAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>) {
    return this.jwt.sign(payload, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      expiresIn: ACCESS_TOKEN_TTL,
    });
  }

  private signRefreshToken(payload: { sub: string; sessionId: string }) {
    return this.jwt.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: REFRESH_TOKEN_TTL,
    });
  }

  private setAccessTokenCookie(res: Response, token: string) {
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'strict',
      maxAge: ACCESS_TOKEN_TTL * 1000,
      path: '/',
    });
  }

  private setRefreshTokenCookie(res: Response, token: string) {
    res.cookie('refresh_token', token, {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'strict',
      maxAge: REFRESH_TOKEN_TTL * 1000,
      path: '/api/v1/auth/refresh',
    });
  }

  private parseDeviceName(userAgent: string): string {
    if (/mobile/i.test(userAgent)) return 'Mobil Cihaz';
    if (/tablet/i.test(userAgent)) return 'Tablet';
    if (/chrome/i.test(userAgent)) return 'Chrome';
    if (/firefox/i.test(userAgent)) return 'Firefox';
    if (/safari/i.test(userAgent)) return 'Safari';
    return 'Web Tarayıcı';
  }

  private async generateUniqueTag(username: string): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const tag = Math.floor(Math.random() * 9000 + 1000).toString();
      const exists = await this.prisma.user.findFirst({
        where: { username: username.toLowerCase(), tag },
      });
      if (!exists) return tag;
    }
    // Fallback: timestamp-based tag
    return Date.now().toString().slice(-4);
  }
}
