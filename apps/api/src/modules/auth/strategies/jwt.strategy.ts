import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

export interface JwtPayload {
  sub: string;      // userId
  email?: string;
  sessionId: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // 1. HTTP-only cookie
        (req: Request) => req?.cookies?.['access_token'] ?? null,
        // 2. Authorization header fallback (for mobile/API clients)
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    // Session validity check
    const session = await this.prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: { select: { id: true, email: true, username: true, isDisabled: true, premiumTier: true, role: true } } },
    });

    if (!session || session.isRevoked || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Oturum geçersiz veya süresi dolmuş');
    }

    if (session.user.isDisabled) {
      throw new UnauthorizedException('Hesabınız devre dışı bırakıldı');
    }

    return {
      id: session.user.id,
      email: session.user.email,
      username: session.user.username,
      premiumTier: session.user.premiumTier,
      role: session.user.role,
      sessionId: payload.sessionId,
    };
  }
}
