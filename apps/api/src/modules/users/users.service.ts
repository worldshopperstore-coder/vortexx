import {
  Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto, UpdateProfileDto, UpdatePasswordDto } from './dto/update-user.dto';
import * as argon2 from 'argon2';

const PUBLIC_USER_SELECT = {
  id: true, username: true, displayName: true, tag: true,
  avatarKey: true, bannerKey: true, accentColor: true,
  status: true, statusMessage: true, premiumTier: true,
  createdAt: true,
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...PUBLIC_USER_SELECT,
        email: true, isVerified: true,
        twoFactorAuth: { select: { isEnabled: true } },
        boostInventory: { select: { totalBoosts: true, usedBoosts: true } },
        
      },
    });

    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    return user;
  }

  async getUserById(targetId: string, requesterId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: targetId },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    // Block check
    if (requesterId && requesterId !== targetId) {
      const block = await this.prisma.block.findFirst({
        where: {
          OR: [
            { blockerId: requesterId, blockedId: targetId },
            { blockerId: targetId, blockedId: requesterId },
          ],
        },
      });
      if (block) throw new NotFoundException('Kullanıcı bulunamadı');
    }

    return user;
  }

  async getUserByUsername(username: string, tag?: string, requesterId?: string) {
    const where: any = { username: username.toLowerCase() };
    if (tag) where.tag = tag;

    const user = await this.prisma.user.findFirst({ where, select: PUBLIC_USER_SELECT });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    return this.getUserById(user.id, requesterId);
  }

  async updateUser(userId: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.displayName && { displayName: dto.displayName }),
        ...(dto.status && { status: dto.status }),
        ...(dto.statusMessage !== undefined && { statusMessage: dto.statusMessage }),
      },
      select: PUBLIC_USER_SELECT,
    });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const { bannerColor, ...profileData } = dto as any;
    await this.prisma.profile.upsert({
      where: { userId },
      create: { userId, ...profileData },
      update: profileData,
    });

    return this.getMe(userId);
  }

  async updateShowcase(userId: string, data: {
    showcaseBadges?: string[];
    showcaseGames?: string[];
    showcaseLinks?: { platform: string; url: string }[];
    showcaseCosmetics?: string[];
  }) {
    const update: Record<string, string> = {};
    if (data.showcaseBadges) update.showcaseBadges = JSON.stringify(data.showcaseBadges.slice(0, 6));
    if (data.showcaseGames) update.showcaseGames = JSON.stringify(data.showcaseGames.slice(0, 4));
    if (data.showcaseCosmetics) update.showcaseCosmetics = JSON.stringify(data.showcaseCosmetics.slice(0, 6));

    // Validate links against domain rules
    if (data.showcaseLinks) {
      const links = data.showcaseLinks.slice(0, 5);
      const blockRules = await this.prisma.linkDomainRule.findMany({ where: { action: 'BLOCK' } });
      const allowRules = await this.prisma.linkDomainRule.findMany({ where: { action: 'ALLOW' } });

      for (const link of links) {
        try {
          const hostname = new URL(link.url).hostname.toLowerCase();
          const isBlocked = blockRules.some((r) => hostname === r.domain || hostname.endsWith('.' + r.domain));
          const isAllowed = allowRules.some((r) => hostname === r.domain || hostname.endsWith('.' + r.domain));
          if (isBlocked && !isAllowed) {
            throw new BadRequestException(`Engelli domain: ${hostname}`);
          }
        } catch (e) {
          if (e instanceof BadRequestException) throw e;
          throw new BadRequestException(`Geçersiz URL: ${link.url}`);
        }
      }
      update.showcaseLinks = JSON.stringify(links);
    }

    await this.prisma.profile.upsert({
      where: { userId },
      create: { userId, ...update },
      update,
    });

    return { updated: true };
  }

  async getShowcase(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      select: { showcaseBadges: true, showcaseGames: true, showcaseLinks: true, showcaseCosmetics: true },
    });
    if (!profile) return { badges: [], games: [], links: [], cosmetics: [] };

    return {
      badges: JSON.parse(profile.showcaseBadges) as string[],
      games: JSON.parse(profile.showcaseGames) as string[],
      links: JSON.parse(profile.showcaseLinks) as { platform: string; url: string }[],
      cosmetics: JSON.parse(profile.showcaseCosmetics) as string[],
    };
  }

  async updatePassword(userId: string, dto: UpdatePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const valid = await argon2.verify(user.passwordHash, dto.currentPassword);
    if (!valid) throw new ForbiddenException('Mevcut şifre hatalı');

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('Yeni şifre eskiyle aynı olamaz');
    }

    const passwordHash = await argon2.hash(dto.newPassword, {
      type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 4,
    });

    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    // Revoke all other sessions
    await this.prisma.session.updateMany({ where: { userId }, data: { isRevoked: true } });

    return { message: 'Şifre güncellendi. Lütfen tekrar giriş yapın.' };
  }

  async updateAvatar(userId: string, avatarKey: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarKey },
      select: { id: true, avatarKey: true },
    });
  }

  async updateBanner(userId: string, bannerKey: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { bannerKey },
      select: { id: true, bannerKey: true },
    });
  }

  async deleteAccount(userId: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new ForbiddenException('Şifre hatalı');

    // Soft delete
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isDisabled: true,
        email: `deleted_${userId}@deleted.vortex`,
        username: `deleted_${userId.slice(0, 8)}`,
        displayName: 'Silinmiş Kullanıcı',
        avatarKey: null,
        bannerKey: null,
        passwordHash: '',
      },
    });

    return { message: 'Hesabınız silindi' };
  }

  async getUserEntitlements(userId: string) {
    return this.prisma.userEntitlement.findMany({
      where: { userId, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
      include: { cosmetic: true },
    });
  }

  async getPublicProfile(targetId: string, requesterId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: targetId },
      select: {
        ...PUBLIC_USER_SELECT,
        bio: true,
        premiumSince: true,
        badges: true,
        profile: {
          select: {
            avatarFrame: true,
            nameEffect: true,
            tagEffect: true,
            profileTheme: true,
            spotifyTrack: true,
            customActivity: true,
            animatedName: true,
            showcaseBadges: true,
            showcaseGames: true,
            showcaseLinks: true,
            showcaseCosmetics: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    // Block check
    if (requesterId && requesterId !== targetId) {
      const block = await this.prisma.block.findFirst({
        where: {
          OR: [
            { blockerId: requesterId, blockedId: targetId },
            { blockerId: targetId, blockedId: requesterId },
          ],
        },
      });
      if (block) throw new NotFoundException('Kullanıcı bulunamadı');
    }

    // Get active cosmetic entitlements
    const entitlements = await this.prisma.userEntitlement.findMany({
      where: { userId: targetId, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
      include: { cosmetic: { select: { key: true, type: true, name: true, previewUrl: true } } },
    });

    return { ...user, entitlements };
  }

  async searchUsers(query: string, limit = 10) {
    return this.prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query.toLowerCase() } },
          { displayName: { contains: query } },
        ],
        isDisabled: false,
      },
      select: PUBLIC_USER_SELECT,
      take: Math.min(limit, 25),
    });
  }
}
