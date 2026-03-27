import {
  Injectable, NotFoundException, ForbiddenException, ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { CreateServerDto, UpdateServerDto, CreateRoleDto, UpdateRoleDto, CreateChannelDto, UpdateChannelDto, CreateInviteDto, CreateCategoryDto, UpdateCategoryDto, DiscoverServersDto } from './dto/server.dto';
import { ChannelType } from '../../common/constants/types';
import { randomBytes } from 'crypto';

// Default role permissions: READ + MESSAGE
const DEFAULT_EVERYONE_PERMISSIONS = BigInt('1024'); // VIEW_CHANNEL + SEND_MESSAGES + READ_MESSAGE_HISTORY
const SERVER_MEMBER_SELECT = {
  user: { select: { id: true, username: true, displayName: true, tag: true, avatarKey: true, status: true, premiumTier: true } },
  roles: { include: { role: { select: { id: true, name: true, color: true, position: true } } } },
};

@Injectable()
export class ServersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  // ── CREATE ──────────────────────────────────────────────
  async createServer(ownerId: string, dto: CreateServerDto) {
    const server = await this.prisma.server.create({
      data: {
        name: dto.name,
        description: dto.description,
        ownerId,
        roles: {
          create: {
            name: '@everyone',
            position: 0,
            permissions: DEFAULT_EVERYONE_PERMISSIONS.toString(),
            isDefault: true,
          },
        },
      },
      include: { roles: true },
    });

    const category = await this.prisma.channelCategory.create({
      data: { serverId: server.id, name: 'GENEL', position: 0 },
    });

    await this.prisma.channel.createMany({
      data: [
        { serverId: server.id, categoryId: category.id, name: 'genel', type: ChannelType.TEXT, position: 0 },
        { serverId: server.id, categoryId: category.id, name: 'Genel Ses', type: ChannelType.VOICE, position: 1 },
      ],
    });

    await this.prisma.serverMember.create({
      data: { serverId: server.id, userId: ownerId },
    });

    return this.prisma.server.findUnique({
      where: { id: server.id },
      include: { channels: { orderBy: { position: 'asc' } }, roles: true },
    });
  }

  // ── GET ─────────────────────────────────────────────────

  // ── CHANNELS ────────────────────────────────────────────
  async createChannel(serverId: string, userId: string, dto: CreateChannelDto) {
    await this.assertPermission(serverId, userId, BigInt('16')); // MANAGE_CHANNELS

    const maxPos = await this.prisma.channel.aggregate({
      where: { serverId, categoryId: dto.categoryId ?? null },
      _max: { position: true },
    });

    return this.prisma.channel.create({
      data: {
        serverId,
        name: dto.name,
        type: dto.type ?? ChannelType.TEXT,
        categoryId: dto.categoryId ?? null,
        topic: dto.topic ?? null,
        isNsfw: dto.nsfw ?? false,
        slowMode: dto.rateLimitPerUser ?? 0,
        bitrate: dto.bitrate ?? 64000,
        userLimit: dto.userLimit ?? 0,
        position: (maxPos._max.position ?? -1) + 1,
      },
      include: { category: true },
    });
  }

  async deleteChannel(serverId: string, channelId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('16'));
    const channel = await this.prisma.channel.findFirst({ where: { id: channelId, serverId } });
    if (!channel) throw new NotFoundException('Kanal bulunamadı');
    await this.prisma.channel.delete({ where: { id: channelId } });
    return { message: 'Kanal silindi' };
  }

  async updateChannel(serverId: string, channelId: string, userId: string, dto: UpdateChannelDto) {
    await this.assertPermission(serverId, userId, BigInt('16'));
    const channel = await this.prisma.channel.findFirst({ where: { id: channelId, serverId } });
    if (!channel) throw new NotFoundException('Kanal bulunamadı');
    return this.prisma.channel.update({
      where: { id: channelId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.topic !== undefined && { topic: dto.topic }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId || null }),
        ...(dto.nsfw !== undefined && { isNsfw: dto.nsfw }),
        ...(dto.slowMode !== undefined && { slowMode: dto.slowMode }),
        ...(dto.bitrate !== undefined && { bitrate: dto.bitrate }),
        ...(dto.userLimit !== undefined && { userLimit: dto.userLimit }),
        ...(dto.position !== undefined && { position: dto.position }),
      },
    });
  }

  // ── CATEGORIES ──────────────────────────────────────────
  async createCategory(serverId: string, userId: string, dto: CreateCategoryDto) {
    await this.assertPermission(serverId, userId, BigInt('16'));
    const maxPos = await this.prisma.channelCategory.aggregate({
      where: { serverId },
      _max: { position: true },
    });
    return this.prisma.channelCategory.create({
      data: { serverId, name: dto.name, position: (maxPos._max.position ?? -1) + 1 },
    });
  }

  async updateCategory(serverId: string, categoryId: string, userId: string, dto: UpdateCategoryDto) {
    await this.assertPermission(serverId, userId, BigInt('16'));
    const cat = await this.prisma.channelCategory.findFirst({ where: { id: categoryId, serverId } });
    if (!cat) throw new NotFoundException('Kategori bulunamadı');
    return this.prisma.channelCategory.update({
      where: { id: categoryId },
      data: { ...(dto.name !== undefined && { name: dto.name }), ...(dto.position !== undefined && { position: dto.position }) },
    });
  }

  async deleteCategory(serverId: string, categoryId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('16'));
    const cat = await this.prisma.channelCategory.findFirst({ where: { id: categoryId, serverId } });
    if (!cat) throw new NotFoundException('Kategori bulunamadı');
    // Kanalları kategorisiz yap
    await this.prisma.channel.updateMany({ where: { categoryId }, data: { categoryId: null } });
    await this.prisma.channelCategory.delete({ where: { id: categoryId } });
    return { message: 'Kategori silindi' };
  }

  async getServer(serverId: string, userId: string) {
    const [member, server] = await Promise.all([
      this.prisma.serverMember.findUnique({
        where: { userId_serverId: { userId, serverId } },
      }),
      this.prisma.server.findUnique({
        where: { id: serverId },
        include: {
          channels: { orderBy: { position: 'asc' }, include: { category: true } },
          categories: { orderBy: { position: 'asc' } },
          roles: { orderBy: { position: 'asc' } },
          _count: { select: { members: true } },
        },
      }),
    ]);
    if (!member) throw new ForbiddenException('Bu sunucunun üyesi değilsiniz');
    return server;
  }

  async getUserServers(userId: string) {
    const memberships = await this.prisma.serverMember.findMany({
      where: { userId },
      include: {
        server: {
          select: {
            id: true, name: true, iconKey: true, isDiscoverable: true, ownerId: true, verificationStatus: true,
            _count: { select: { members: true } },
          },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });
    return memberships.map((m) => m.server);
  }

  // ── UPDATE ──────────────────────────────────────────────
  async updateServer(serverId: string, userId: string, dto: UpdateServerDto) {
    await this.assertPermission(serverId, userId, BigInt('8')); // MANAGE_SERVER

    if (dto.vanityUrl) {
      const taken = await this.prisma.server.findFirst({ where: { vanityUrl: dto.vanityUrl, id: { not: serverId } } });
      if (taken) throw new ConflictException('Bu vanity URL zaten kullanımda');
    }

    return this.prisma.server.update({ where: { id: serverId }, data: dto });
  }

  async updateServerIcon(serverId: string, userId: string, file: Express.Multer.File) {
    await this.assertPermission(serverId, userId, BigInt('32')); // MANAGE_SERVER
    const url = await this.storage.uploadServerIcon(serverId, file);
    return this.prisma.server.update({ where: { id: serverId }, data: { iconKey: url } });
  }

  async deleteServer(serverId: string, userId: string) {
    await this.assertOwner(serverId, userId);
    await this.prisma.server.delete({ where: { id: serverId } });
    return { message: 'Sunucu silindi' };
  }

  // ── MEMBERS ──────────────────────────────────────────────
  async getMembers(serverId: string, userId: string, limit = 50, cursor?: string) {
    const [member, members] = await Promise.all([
      this.prisma.serverMember.findUnique({
        where: { userId_serverId: { userId, serverId } },
      }),
      this.prisma.serverMember.findMany({
        where: { serverId },
        include: SERVER_MEMBER_SELECT,
        take: limit,
        ...(cursor && { cursor: { id: cursor }, skip: 1 }),
        orderBy: { joinedAt: 'asc' },
      }),
    ]);
    if (!member) throw new ForbiddenException('Bu sunucunun üyesi değilsiniz');
    return members;
  }

  async kickMember(serverId: string, targetId: string, executorId: string, reason?: string) {
    await this.assertPermission(serverId, executorId, BigInt('2')); // KICK_MEMBERS
    if (targetId === executorId) throw new BadRequestException('Kendinizi atamazsınız');
    await this.assertOwnerIsNotTarget(serverId, targetId);

    await this.prisma.serverMember.delete({ where: { userId_serverId: { userId: targetId, serverId } } });

    await this.prisma.auditLog.create({
      data: { serverId, actorId: executorId, targetId, action: 'MEMBER_KICK', reason },
    });

    return { message: 'Üye atıldı' };
  }

  async banMember(serverId: string, targetId: string, executorId: string, reason?: string, deleteMessageDays = 0) {
    await this.assertPermission(serverId, executorId, BigInt('4')); // BAN_MEMBERS
    if (targetId === executorId) throw new BadRequestException('Kendinizi yasaklayamazsınız');
    await this.assertOwnerIsNotTarget(serverId, targetId);

    await this.prisma.serverMember.deleteMany({ where: { serverId, userId: targetId } });
    await this.prisma.userBan.upsert({
      where: { serverId_userId: { serverId, userId: targetId } },
      create: { serverId, userId: targetId, reason },
      update: { reason },
    });
    await this.prisma.auditLog.create({ data: { serverId, actorId: executorId, targetId, action: 'MEMBER_BAN', reason } });

    return { message: 'Üye yasaklandı' };
  }

  async unbanMember(serverId: string, targetId: string, executorId: string) {
    await this.assertPermission(serverId, executorId, BigInt('4'));
    await this.prisma.userBan.delete({
      where: { serverId_userId: { serverId, userId: targetId } },
    });
    return { message: 'Yasak kaldırıldı' };
  }

  async getBans(serverId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('4'));
    return this.prisma.userBan.findMany({
      where: { serverId },
    });
  }

  async updateMemberNick(serverId: string, targetId: string, executorId: string, nick: string | null) {
    const isSelf = targetId === executorId;
    if (!isSelf) {
      await this.assertPermission(serverId, executorId, BigInt('134217728')); // MANAGE_NICKNAMES
    } else {
      await this.assertPermission(serverId, executorId, BigInt('67108864')); // CHANGE_NICKNAME
    }
    return this.prisma.serverMember.update({
      where: { userId_serverId: { userId: targetId, serverId } },
      data: { nickname: nick },
    });
  }

  // ── ROLES ────────────────────────────────────────────────
  async createRole(serverId: string, userId: string, dto: CreateRoleDto) {
    await this.assertPermission(serverId, userId, BigInt('268435456')); // MANAGE_ROLES

    const maxPos = await this.prisma.role.aggregate({ where: { serverId }, _max: { position: true } });
    return this.prisma.role.create({
      data: {
        serverId,
        name: dto.name,
        color: dto.color ?? 0,
        hoist: dto.hoist ?? false,
        mentionable: dto.mentionable ?? false,
        position: (maxPos._max.position ?? 0) + 1,
        permissions: '0',
      },
    });
  }

  async updateRole(serverId: string, roleId: string, userId: string, dto: UpdateRoleDto) {
    await this.assertPermission(serverId, userId, BigInt('268435456'));
    const role = await this.prisma.role.findFirst({ where: { id: roleId, serverId } });
    if (!role) throw new NotFoundException('Rol bulunamadı');
    if (role.isDefault) {
      // Everyone rolünün izinlerini MANAGE_SERVER sahibi değiştirebilir
    }

    return this.prisma.role.update({ where: { id: roleId }, data: dto });
  }

  async deleteRole(serverId: string, roleId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('268435456'));
    const role = await this.prisma.role.findFirst({ where: { id: roleId, serverId } });
    if (!role) throw new NotFoundException('Rol bulunamadı');
    if (role.isDefault) throw new BadRequestException('@everyone rolü silinemez');

    await this.prisma.role.delete({ where: { id: roleId } });
    return { message: 'Rol silindi' };
  }

  async assignRole(serverId: string, targetId: string, roleId: string, executorId: string) {
    await this.assertPermission(serverId, executorId, BigInt('268435456'));
    const [member, role] = await Promise.all([
      this.prisma.serverMember.findUnique({ where: { userId_serverId: { userId: targetId, serverId } } }),
      this.prisma.role.findFirst({ where: { id: roleId, serverId } }),
    ]);
    if (!member) throw new NotFoundException('Üye bulunamadı');
    if (!role) throw new NotFoundException('Rol bulunamadı');

    await this.prisma.memberRole.upsert({
      where: { memberId_roleId: { memberId: member.id, roleId } },
      create: { memberId: member.id, roleId },
      update: {},
    });
    return { message: 'Rol atandı' };
  }

  async removeRole(serverId: string, targetId: string, roleId: string, executorId: string) {
    await this.assertPermission(serverId, executorId, BigInt('268435456'));
    const member = await this.prisma.serverMember.findUnique({ where: { userId_serverId: { userId: targetId, serverId } } });
    if (!member) throw new NotFoundException('Üye bulunamadı');

    await this.prisma.memberRole.delete({ where: { memberId_roleId: { memberId: member.id, roleId } } });
    return { message: 'Rol kaldırıldı' };
  }

  // ── INVITES ──────────────────────────────────────────────
  async createInvite(serverId: string, channelId: string, creatorId: string, dto: CreateInviteDto) {
    await this.assertPermission(serverId, creatorId, BigInt('1')); // CREATE_INVITE
    const code = randomBytes(6).toString('base64url');
    const expiresAt = dto.maxAge ? new Date(Date.now() + dto.maxAge * 1000) : null;

    return this.prisma.serverInvite.create({
      data: {
        code,
        serverId,
        channelId,
        creatorId,
        maxUses: dto.maxUses ?? 0,
        maxAge: dto.maxAge ?? 0,
        expiresAt,
        isTemporary: dto.temporary ?? false,
      },
      include: {
        server: { select: { id: true, name: true, iconKey: true, _count: { select: { members: true } } } },
        creator: { select: { id: true, username: true, displayName: true, tag: true } },
      },
    });
  }

  async joinByInvite(code: string, userId: string) {
    const invite = await this.prisma.serverInvite.findUnique({
      where: { code },
      include: { server: true },
    });

    if (!invite) throw new NotFoundException('Davet bulunamadı');
    if (invite.expiresAt && invite.expiresAt < new Date()) throw new ForbiddenException('Davetin süresi dolmuş');
    if (invite.maxUses > 0 && (invite.maxUses && invite.usedCount >= invite.maxUses)) throw new ForbiddenException('Davet kullanım limitine ulaştı');

    // Ban kontrolü
    const ban = await this.prisma.userBan.findFirst({ where: { serverId: invite.serverId, userId } });
    if (ban) throw new ForbiddenException('Bu sunucudan yasaklandınız');

    const existing = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId: invite.serverId } },
    });
    if (existing) return { alreadyMember: true, server: invite.server };

    await this.prisma.serverMember.create({ data: { serverId: invite.serverId, userId } });
    await this.prisma.serverInvite.update({ where: { id: invite.id }, data: { usedCount: { increment: 1 } } });

    return { joined: true, server: invite.server };
  }

  async getInvites(serverId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('32')); // MANAGE_SERVER
    return this.prisma.serverInvite.findMany({
      where: { serverId },
      include: {
        creator: { select: { id: true, username: true, displayName: true, avatarKey: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeInvite(serverId: string, inviteId: string, userId: string) {
    await this.assertPermission(serverId, userId, BigInt('32')); // MANAGE_SERVER
    const invite = await this.prisma.serverInvite.findFirst({ where: { id: inviteId, serverId } });
    if (!invite) throw new NotFoundException('Davet bulunamadı');
    await this.prisma.serverInvite.delete({ where: { id: inviteId } });
    return { message: 'Davet iptal edildi' };
  }

  async getInvitePreview(code: string) {
    const invite = await this.prisma.serverInvite.findUnique({
      where: { code },
      include: {
        server: {
          select: {
            id: true, name: true, iconKey: true, description: true, verificationStatus: true,
            _count: { select: { members: true } },
          },
        },
      },
    });
    if (!invite) throw new NotFoundException('Davet bulunamadı');
    if (invite.expiresAt && invite.expiresAt < new Date()) throw new ForbiddenException('Davetin süresi dolmuş');
    return {
      code: invite.code,
      server: invite.server,
      expiresAt: invite.expiresAt,
    };
  }

  async leaveServer(serverId: string, userId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Sunucu bulunamadı');
    if (server.ownerId === userId) throw new BadRequestException('Sunucu sahibi ayrılamaz. Önce sahipliği devredin.');

    await this.prisma.serverMember.delete({ where: { userId_serverId: { userId, serverId } } });
    return { message: 'Sunucudan ayrıldınız' };
  }

  // ── DISCOVERY ────────────────────────────────────────────
  private static readonly VERIFICATION_RANK: Record<string, number> = {
    NONE: 0, VERIFIED: 1, OFFICIAL: 2, CREATOR: 3,
  };

  private static readonly SERVER_CATEGORIES = [
    'GAMING', 'MUSIC', 'EDUCATION', 'SCIENCE', 'ENTERTAINMENT', 'COMMUNITY', 'OTHER',
  ] as const;

  async discoverServers(dto: DiscoverServersDto, userId?: string) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 24;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = { isDiscoverable: true };

    if (dto.search) {
      where.OR = [
        { name: { contains: dto.search, mode: 'insensitive' } },
        { description: { contains: dto.search, mode: 'insensitive' } },
      ];
    }

    if (dto.category) {
      where.category = dto.category;
    }

    // Trust filters
    if (dto.verification && dto.verification !== 'NONE') {
      const minRank = ServersService.VERIFICATION_RANK[dto.verification] ?? 0;
      const allowedStatuses = Object.entries(ServersService.VERIFICATION_RANK)
        .filter(([, rank]) => rank >= minRank)
        .map(([status]) => status);
      where.verificationStatus = { in: allowedStatuses };
    }

    if (dto.minBoostLevel !== undefined && dto.minBoostLevel > 0) {
      where.boostLevel = { gte: dto.minBoostLevel };
    }

    // For minMembers, we use a having-like filter after query (Prisma limitation with _count)
    // We'll handle it via a raw filter approach — first get all, then server-filter for member count
    // OR we can use a two-step approach. For efficiency, let's use orderBy with _count.

    // Build orderBy
    let orderBy: any;
    switch (dto.sort) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'members':
        orderBy = { members: { _count: 'desc' } };
        break;
      case 'popular':
      default:
        // Popular = combination of boost level + member count (approximated by boostLevel desc, then member count)
        orderBy = [{ boostLevel: 'desc' }, { members: { _count: 'desc' } }];
        break;
    }

    const [servers, total] = await Promise.all([
      this.prisma.server.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          iconKey: true,
          bannerKey: true,
          splashKey: true,
          category: true,
          tags: true,
          boostLevel: true,
          boostCount: true,
          verificationStatus: true,
          createdAt: true,
          _count: { select: { members: true } },
        },
        orderBy,
        skip,
        take: limit + 1, // fetch one extra to determine hasMore
      }),
      this.prisma.server.count({ where }),
    ]);

    // Apply minMembers filter if specified (post-query)
    let filtered = servers;
    if (dto.minMembers && dto.minMembers > 0) {
      filtered = servers.filter((s) => s._count.members >= dto.minMembers!);
    }

    // Check if user is already a member of these servers
    let memberSet = new Set<string>();
    if (userId) {
      const memberships = await this.prisma.serverMember.findMany({
        where: { userId, serverId: { in: filtered.map((s) => s.id) } },
        select: { serverId: true },
      });
      memberSet = new Set(memberships.map((m) => m.serverId));
    }

    const hasMore = filtered.length > limit;
    const items = filtered.slice(0, limit).map((s) => ({
      ...s,
      memberCount: s._count.members,
      _count: undefined,
      isMember: memberSet.has(s.id),
    }));

    return {
      items,
      total,
      page,
      limit,
      hasMore,
    };
  }

  getDiscoverCategories() {
    return ServersService.SERVER_CATEGORIES.map((cat) => ({
      id: cat,
      name: cat.charAt(0) + cat.slice(1).toLowerCase(),
    }));
  }

  async joinDiscoveredServer(serverId: string, userId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Sunucu bulunamadı');
    if (!server.isDiscoverable) throw new ForbiddenException('Bu sunucu keşfedilebilir değil');

    // Check ban
    const ban = await this.prisma.userBan.findFirst({ where: { serverId, userId } });
    if (ban) throw new ForbiddenException('Bu sunucudan yasaklandınız');

    const existing = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId } },
    });
    if (existing) return { alreadyMember: true, server: { id: server.id, name: server.name } };

    await this.prisma.serverMember.create({ data: { serverId, userId } });
    return { joined: true, server: { id: server.id, name: server.name } };
  }

  // ── PRIVATE HELPERS ──────────────────────────────────────
  private async assertMember(serverId: string, userId: string) {
    const member = await this.prisma.serverMember.findUnique({
      where: { userId_serverId: { userId, serverId } },
    });
    if (!member) throw new ForbiddenException('Bu sunucunun üyesi değilsiniz');
    return member;
  }

  private async assertOwner(serverId: string, userId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (!server) throw new NotFoundException('Sunucu bulunamadı');
    if (server.ownerId !== userId) throw new ForbiddenException('Bu işlem için sunucu sahibi olmanız gerekiyor');
    return server;
  }

  private async assertOwnerIsNotTarget(serverId: string, targetId: string) {
    const server = await this.prisma.server.findUnique({ where: { id: serverId } });
    if (server?.ownerId === targetId) throw new ForbiddenException('Sunucu sahibine bu işlemi uygulayamazsınız');
  }

  async computePermissions(serverId: string, userId: string): Promise<bigint> {
    // Single query: fetch server + member + roles in parallel
    const [server, member, everyoneRole] = await Promise.all([
      this.prisma.server.findUnique({ where: { id: serverId }, select: { ownerId: true } }),
      this.prisma.serverMember.findUnique({
        where: { userId_serverId: { userId, serverId } },
        include: { roles: { include: { role: true } } },
      }),
      this.prisma.role.findFirst({ where: { serverId, isDefault: true }, select: { permissions: true } }),
    ]);
    if (!server) return BigInt(0);
    if (server.ownerId === userId) return BigInt('9223372036854775807');
    if (!member) return BigInt(0);

    let perms = BigInt(everyoneRole?.permissions ?? '0');
    for (const mr of member.roles) {
      perms |= BigInt(mr.role.permissions);
    }
    if (perms & BigInt('8')) return BigInt('9223372036854775807');
    return perms;
  }

  private async assertPermission(serverId: string, userId: string, flag: bigint) {
    const perms = await this.computePermissions(serverId, userId);
    if (!(perms & flag) && !(perms & BigInt('8'))) {
      throw new ForbiddenException('Bu işlem için yetkiniz yok');
    }
  }
}
