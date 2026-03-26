import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ServersService } from '../servers/servers.service';
import { CreateChannelDto } from '../servers/dto/server.dto';

interface UpdateChannelDto {
  name?: string;
  topic?: string;
  nsfw?: boolean;
  rateLimitPerUser?: number;
  bitrate?: number;
  userLimit?: number;
  position?: number;
  categoryId?: string | null;
}

@Injectable()
export class ChannelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly serversService: ServersService,
  ) {}

  async createChannel(serverId: string, userId: string, dto: CreateChannelDto) {
    await this.assertManageChannels(serverId, userId);

    const maxPos = await this.prisma.channel.aggregate({
      where: { serverId, categoryId: dto.categoryId ?? null },
      _max: { position: true },
    });

    return this.prisma.channel.create({
      data: {
        serverId,
        name: dto.name.toLowerCase().replace(/\s+/g, '-'),
        type: dto.type ?? 'TEXT',
        topic: dto.topic,
        categoryId: dto.categoryId ?? null,
        isNsfw: dto.nsfw ?? false,
        slowMode: dto.rateLimitPerUser ?? 0,
        bitrate: dto.bitrate ?? 64000,
        userLimit: dto.userLimit ?? 0,
        position: (maxPos._max.position ?? 0) + 1,
      },
    });
  }

  async getChannel(channelId: string, userId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
      include: { overwrites: true },
    });
    if (!channel) throw new NotFoundException('Kanal bulunamadı');

    await this.assertCanRead(channel.serverId!, userId, channelId);
    return channel;
  }

  async updateChannel(channelId: string, userId: string, dto: UpdateChannelDto) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel || !channel.serverId) throw new NotFoundException('Kanal bulunamadı');

    await this.assertManageChannels(channel.serverId, userId);

    return this.prisma.channel.update({
      where: { id: channelId },
      data: {
        ...(dto.name && { name: dto.name.toLowerCase().replace(/\s+/g, '-') }),
        ...(dto.topic !== undefined && { topic: dto.topic }),
        ...(dto.nsfw !== undefined && { isNsfw: dto.nsfw }),
        ...(dto.rateLimitPerUser !== undefined && { slowMode: dto.rateLimitPerUser }),
        ...(dto.bitrate !== undefined && { bitrate: dto.bitrate }),
        ...(dto.userLimit !== undefined && { userLimit: dto.userLimit }),
        ...(dto.position !== undefined && { position: dto.position }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
      },
    });
  }

  async deleteChannel(channelId: string, userId: string) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel || !channel.serverId) throw new NotFoundException('Kanal bulunamadı');

    await this.assertManageChannels(channel.serverId, userId);
    await this.prisma.channel.delete({ where: { id: channelId } });
    return { message: 'Kanal silindi' };
  }

  // ── PERMISSION OVERWRITES ────────────────────────────────
  async updatePermissionOverwrite(
    channelId: string,
    userId: string,
    targetId: string,
    targetType: 'role' | 'member',
    allow: string,
    deny: string,
  ) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel?.serverId) throw new NotFoundException('Kanal bulunamadı');
    await this.assertManageChannels(channel.serverId, userId);

    return this.prisma.channelPermissionOverwrite.upsert({
      where: { channelId_targetType_targetId: { channelId, targetType, targetId } },
      create: { channelId, targetId, targetType, allow, deny },
      update: { allow, deny },
    });
  }

  async deletePermissionOverwrite(channelId: string, targetId: string, userId: string) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel?.serverId) throw new NotFoundException('Kanal bulunamadı');
    await this.assertManageChannels(channel.serverId, userId);

    await this.prisma.channelPermissionOverwrite.delete({
      where: { channelId_targetType_targetId: { channelId, targetType: 'role', targetId } },
    });
    return { message: 'İzin istisnası silindi' };
  }

  // ── COMPUTE CHANNEL PERMISSIONS ──────────────────────────
  async computeChannelPermissions(channelId: string, userId: string): Promise<bigint> {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel?.serverId) return BigInt(0);

    // Fetch permissions and channel overwrites in parallel
    const [permsBase, overwrites, everyoneRole, member] = await Promise.all([
      this.serversService.computePermissions(channel.serverId, userId),
      this.prisma.channelPermissionOverwrite.findMany({ where: { channelId } }),
      this.prisma.role.findFirst({
        where: { serverId: channel.serverId, isDefault: true },
        select: { id: true },
      }),
      this.prisma.serverMember.findUnique({
        where: { userId_serverId: { serverId: channel.serverId, userId } },
        include: { roles: { select: { roleId: true } } },
      }),
    ]);

    let perms = permsBase;
    if (perms & BigInt('8')) return BigInt('9223372036854775807'); // ADMINISTRATOR

    // @everyone overwrite
    const everyoneOw = overwrites.find((o) => o.targetId === everyoneRole?.id);
    if (everyoneOw) {
      perms &= ~BigInt(everyoneOw.deny);
      perms |= BigInt(everyoneOw.allow);
    }

    if (member) {
      const roleIds = member.roles.map((r) => r.roleId);
      let roleDeny = BigInt(0);
      let roleAllow = BigInt(0);

      for (const ow of overwrites.filter((o) => roleIds.includes(o.targetId))) {
        roleDeny |= BigInt(ow.deny);
        roleAllow |= BigInt(ow.allow);
      }

      perms &= ~roleDeny;
      perms |= roleAllow;

      // Member-specific overwrite
      const memberOw = overwrites.find((o) => o.targetId === member.userId);
      if (memberOw) {
        perms &= ~BigInt(memberOw.deny);
        perms |= BigInt(memberOw.allow);
      }
    }

    return perms;
  }

  // ── PRIVATE ─────────────────────────────────────────────
  private async assertManageChannels(serverId: string, userId: string) {
    const perms = await this.serversService.computePermissions(serverId, userId);
    if (!(perms & BigInt('16')) && !(perms & BigInt('8'))) {
      throw new ForbiddenException('Kanalları yönetme yetkiniz yok');
    }
  }

  async assertCanRead(serverId: string, userId: string, channelId: string) {
    const perms = await this.computeChannelPermissions(channelId, userId);
    if (!(perms & BigInt('1024')) && !(perms & BigInt('8'))) {
      throw new ForbiddenException('Bu kanala erişim izniniz yok');
    }
  }
}
