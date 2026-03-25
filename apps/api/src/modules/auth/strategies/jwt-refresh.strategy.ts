import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.['refresh_token'] ?? null,
        (req: Request) => req?.body?.refreshToken ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: { sub: string; sessionId: string }) {
    const refreshToken =
      req?.cookies?.['refresh_token'] ?? req?.body?.refreshToken;

    if (!refreshToken) throw new UnauthorizedException('Refresh token bulunamadı');

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: { select: { id: true, email: true, username: true, isDisabled: true, premiumTier: true } } },
    });

    if (!session || session.isRevoked) {
      throw new UnauthorizedException('Oturum geçersiz');
    }

    if (session.expiresAt < new Date()) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Oturum süresi doldu, tekrar giriş yapın');
    }

    return {
      id: session.user.id,
      email: session.user.email,
      username: session.user.username,
      premiumTier: session.user.premiumTier,
      sessionId: session.id,
      refreshToken,
    };
  }
}
