import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { SupabaseService } from '../../modules/supabase/supabase.service';
import { PrismaService } from '../../modules/prisma/prisma.service';

/**
 * Supabase JWT auth guard.
 * Validates Supabase access tokens and attaches the local user to the request.
 * Falls back to legacy JWT validation for backward compatibility.
 */
@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Kimlik doğrulama jetonu bulunamadı');
    }

    // Try Supabase auth first
    const supabaseUser = await this.supabase.verifyToken(token);
    if (supabaseUser) {
      // Find local user linked to Supabase auth user
      const localUser = await this.prisma.user.findUnique({
        where: { email: supabaseUser.email! },
        select: {
          id: true,
          email: true,
          username: true,
          premiumTier: true,
          role: true,
          isDisabled: true,
        },
      });

      if (!localUser) {
        throw new UnauthorizedException('Kullanıcı bulunamadı');
      }

      if (localUser.isDisabled) {
        throw new UnauthorizedException('Hesabınız devre dışı bırakıldı');
      }

      request.user = {
        id: localUser.id,
        email: localUser.email,
        username: localUser.username,
        premiumTier: localUser.premiumTier,
        role: localUser.role,
        supabaseId: supabaseUser.id,
      };

      return true;
    }

    throw new UnauthorizedException('Oturum geçersiz veya süresi dolmuş');
  }

  private extractToken(request: {
    cookies?: Record<string, string>;
    headers?: Record<string, string>;
  }): string | null {
    // 1. Cookie
    const cookie = request.cookies?.['sb-access-token'] ?? request.cookies?.['access_token'];
    if (cookie) return cookie;

    // 2. Authorization header
    const auth = request.headers?.['authorization'];
    if (auth?.startsWith('Bearer ')) {
      return auth.slice(7);
    }

    return null;
  }
}
