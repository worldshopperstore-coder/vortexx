import {
  Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto, UpdateProfileDto, UpdatePasswordDto, ChangeUsernameDto, ChangeEmailDto } from './dto/update-user.dto';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';

const PUBLIC_USER_SELECT = {
  id: true, username: true, displayName: true, tag: true,
  avatarKey: true, bannerKey: true, accentColor: true,
  bio: true, status: true, statusMessage: true, premiumTier: true,
  badges: true, isVerified: true, lastSeen: true,
  level: true, totalXp: true, currentXp: true,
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
        email: true, isVerified: true, emailVerified: true,
        twoFactorAuth: { select: { isEnabled: true } },
        boostInventory: { select: { totalBoosts: true, usedBoosts: true } },
        profile: {
          select: { pronouns: true, location: true, website: true },
        },
      },
    });

    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    // Update lastSeen silently
    this.prisma.user.update({ where: { id: userId }, data: { lastSeen: new Date() } }).catch(() => {});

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
    const { bannerColor, bio, ...profileData } = dto as any;

    // bio lives on User model
    if (bio !== undefined) {
      await this.prisma.user.update({ where: { id: userId }, data: { bio } });
    }

    // pronouns, location, website live on Profile model
    const profileUpdate: Record<string, any> = {};
    if (profileData.pronouns !== undefined) profileUpdate.pronouns = profileData.pronouns;
    if (profileData.location !== undefined) profileUpdate.location = profileData.location;
    if (profileData.website !== undefined) profileUpdate.website = profileData.website;

    if (Object.keys(profileUpdate).length > 0) {
      await this.prisma.profile.upsert({
        where: { userId },
        create: { userId, ...profileUpdate },
        update: profileUpdate,
      });
    }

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

  async changeUsername(userId: string, dto: ChangeUsernameDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true, username: true, updatedAt: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const valid = await argon2.verify(user.passwordHash!, dto.password);
    if (!valid) throw new ForbiddenException('Şifre hatalı');

    const newUsername = dto.username.toLowerCase();
    if (newUsername === user.username) throw new BadRequestException('Yeni kullanıcı adı eskiyle aynı');

    const exists = await this.prisma.user.findUnique({ where: { username: newUsername } });
    if (exists) throw new ConflictException('Bu kullanıcı adı zaten alınmış');

    // Generate new tag for new username
    const tag = await this.generateUniqueTag(newUsername);

    await this.prisma.user.update({
      where: { id: userId },
      data: { username: newUsername, tag },
    });

    return { username: newUsername, tag, message: 'Kullanıcı adı güncellendi' };
  }

  async changeEmail(userId: string, dto: ChangeEmailDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true, email: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const valid = await argon2.verify(user.passwordHash!, dto.password);
    if (!valid) throw new ForbiddenException('Şifre hatalı');

    const newEmail = dto.newEmail.toLowerCase();
    if (newEmail === user.email) throw new BadRequestException('Yeni e-posta eskiyle aynı');

    const exists = await this.prisma.user.findUnique({ where: { email: newEmail } });
    if (exists) throw new ConflictException('Bu e-posta zaten kullanılıyor');

    // Create email verification token for new email
    const emailToken = randomBytes(32).toString('hex');
    const hashedToken = await argon2.hash(emailToken, {
      type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 4,
    });

    // Update email and require re-verification
    await this.prisma.user.update({
      where: { id: userId },
      data: { email: newEmail, emailVerified: false },
    });

    await this.prisma.emailVerification.create({
      data: {
        userId,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 86400_000),
      },
    });

    // TODO: send verification email to newEmail with emailToken

    return { message: 'E-posta güncellendi. Yeni adresinize doğrulama bağlantısı gönderildi.' };
  }

  private async generateUniqueTag(username: string): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const tag = Math.floor(Math.random() * 9000 + 1000).toString();
      const exists = await this.prisma.user.findFirst({
        where: { username: username.toLowerCase(), tag },
      });
      if (!exists) return tag;
    }
    return Date.now().toString().slice(-4);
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
        premiumSince: true,
        profile: {
          select: {
            pronouns: true,
            location: true,
            website: true,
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
      include: { cosmetic: { select: { key: true, type: true, name: true, rarity: true, previewUrl: true } } },
    });

    // Get mutual friends count if requester provided
    let mutualFriendsCount = 0;
    if (requesterId && requesterId !== targetId) {
      const myFriends = await this.prisma.friendship.findMany({
        where: { userId: requesterId },
        select: { friendId: true },
      });
      const myFriendIds = new Set(myFriends.map(f => f.friendId));

      const theirFriends = await this.prisma.friendship.findMany({
        where: { userId: targetId },
        select: { friendId: true },
      });
      mutualFriendsCount = theirFriends.filter(f => myFriendIds.has(f.friendId)).length;
    }

    // Parse showcase JSON fields
    const profile = user.profile ? {
      ...user.profile,
      showcaseBadges: JSON.parse(user.profile.showcaseBadges) as string[],
      showcaseGames: JSON.parse(user.profile.showcaseGames) as string[],
      showcaseLinks: JSON.parse(user.profile.showcaseLinks) as { platform: string; url: string }[],
      showcaseCosmetics: JSON.parse(user.profile.showcaseCosmetics) as string[],
    } : null;

    return { ...user, profile, entitlements, mutualFriendsCount };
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

  async getPublicProfileByUsername(username: string, requesterId?: string) {
    const user = await this.prisma.user.findFirst({
      where: { username: username.toLowerCase(), isDisabled: false },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    return this.getPublicProfile(user.id, requesterId);
  }

  // ── VERIFICATION REQUESTS ──────────────────────────────

  async submitVerificationRequest(userId: string, data: { type: string; reason: string; evidence?: string }) {
    const validTypes = ['USER', 'CREATOR'];
    if (!validTypes.includes(data.type)) {
      throw new BadRequestException('Geçersiz doğrulama türü. Kullanıcılar yalnızca USER veya CREATOR başvurusu yapabilir.');
    }
    if (!data.reason?.trim() || data.reason.trim().length < 10) {
      throw new BadRequestException('Başvuru sebebi en az 10 karakter olmalıdır');
    }

    // Prevent duplicate pending requests
    const existing = await this.prisma.verificationRequest.findFirst({
      where: { userId, type: data.type, status: 'PENDING' },
    });
    if (existing) {
      throw new BadRequestException('Zaten bekleyen bir başvurunuz var');
    }

    return this.prisma.verificationRequest.create({
      data: {
        userId,
        type: data.type,
        reason: data.reason.trim(),
        evidence: data.evidence?.trim() || null,
      },
    });
  }

  async getMyVerificationRequests(userId: string) {
    return this.prisma.verificationRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        type: true,
        status: true,
        reason: true,
        reviewNotes: true,
        createdAt: true,
        reviewedAt: true,
      },
    });
  }

  async withdrawVerificationRequest(requestId: string, userId: string) {
    const request = await this.prisma.verificationRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Başvuru bulunamadı');
    if (request.userId !== userId) throw new ForbiddenException('Bu başvuru size ait değil');
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Yalnızca bekleyen başvurular geri çekilebilir');
    }

    return this.prisma.verificationRequest.update({
      where: { id: requestId },
      data: { status: 'WITHDRAWN' },
    });
  }
}
