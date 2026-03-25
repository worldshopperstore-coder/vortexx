const fs = require('fs');
const path = require('path');

function fixFile(relPath, fn) {
  const fullPath = path.join(__dirname, relPath);
  if (!fs.existsSync(fullPath)) { console.log('SKIP:', relPath); return; }
  let content = fs.readFileSync(fullPath, 'utf8');
  const newContent = fn(content);
  fs.writeFileSync(fullPath, newContent, 'utf8');
  console.log('Fixed:', relPath);
}

// users.service.ts - remove non-existent fields and fix field names
fixFile('apps/api/src/modules/users/users.service.ts', c => {
  return c
    // Fix PUBLIC_USER_SELECT - remove non-existent schema fields
    .replace(
      /const PUBLIC_USER_SELECT = \{[\s\S]*?\};/,
      `const PUBLIC_USER_SELECT = {
  id: true, username: true, displayName: true, tag: true,
  avatarKey: true, bannerKey: true, accentColor: true,
  status: true, statusMessage: true, premiumTier: true,
  createdAt: true,
};`
    )
    // Fix boostInventory field
    .replace(`totalBoosts: true, availableBoosts: true`, `totalBoosts: true, usedBoosts: true`)
    // Fix subscription (no subscription relation on User in our schema)
    .replace(`subscription: { select: { status: true, currentPeriodEnd: true } },`, '')
    // Fix revokedAt → isRevoked
    .replace(`data: { revokedAt: new Date() }`, `data: { isRevoked: true }`)
    // Fix updateAvatar - use avatarKey not avatarUrl param name
    .replace(
      `async updateAvatar(userId: string, avatarUrl: string) {\n    return this.prisma.user.update({\n      where: { id: userId },\n      data: { avatarUrl },\n      select: { id: true, avatarKey: true },\n    });\n  }`,
      `async updateAvatar(userId: string, avatarKey: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarKey },
      select: { id: true, avatarKey: true },
    });
  }`
    )
    // Fix updateBanner - use bannerKey
    .replace(
      `async updateBanner(userId: string, bannerUrl: string) {\n    return this.prisma.user.update({\n      where: { id: userId },\n      data: { bannerUrl },\n      select: { id: true, bannerUrl: true },\n    });\n  }`,
      `async updateBanner(userId: string, bannerKey: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { bannerKey },
      select: { id: true, bannerKey: true },
    });
  }`
    )
    // Fix deleteAccount soft delete fields
    .replace(`avatarUrl: null,\n        bannerUrl: null,`, `avatarKey: null,\n        bannerKey: null,`)
    // Fix updateUser - remove customStatus (doesn't exist, use statusMessage instead)
    .replace(`...(dto.customStatus !== undefined && { customStatus: dto.customStatus }),`, `...(dto.statusMessage !== undefined && { statusMessage: dto.statusMessage }),`)
    // Fix updateProfile - remove non-existent profile fields
    .replace(
      `await this.prisma.profile.upsert({\n      where: { userId },\n      create: { userId, ...dto },\n      update: dto,\n    });\n\n    // Also update banner color on user if provided\n    if (dto.bannerColor) {\n      await this.prisma.user.update({ where: { id: userId }, data: { bannerColor: dto.bannerColor } });\n    }`,
      `if (dto.bio !== undefined) {
      await this.prisma.user.update({ where: { id: userId }, data: { bio: dto.bio } });
    }`
    )
    // Fix mode: 'insensitive' (SQLite doesn't support it)
    .replace(/, mode: 'insensitive'/g, '')
    .replace(`bannerColor: too }`, '')
    // Remove UserEntitlement query (cosmeticItem not in our schema)
    .replace(
      `async getUserEntitlements(userId: string) {\n    return this.prisma.userEntitlement.findMany({\n      where: { userId, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },\n      include: { cosmeticItem: true },\n    });\n  }`,
      `async getUserEntitlements(userId: string) {
    return [];
  }`
    );
});

// notifications.service.ts - fix field names
fixFile('apps/api/src/modules/notifications/notifications.service.ts', c => {
  return c
    .replace(/NotificationType\.\w+/g, m => `'${m.split('.')[1]}'`)
    .replace(`avatarUrl: true`, `avatarKey: true`)
    .replace(`import { NotificationType } from '../../common/constants/types';`, '')
    .replace(/import \{[^}]+\} from '@prisma\/client';\n?/g, '');
});

// realtime.gateway.ts - fix UserStatus import
fixFile('apps/api/src/modules/realtime/realtime.gateway.ts', c => {
  return c
    .replace(`status: UserStatus.ONLINE`, `status: 'ONLINE'`)
    .replace(`status: UserStatus.OFFLINE`, `status: 'OFFLINE'`)
    .replace(`status: UserStatus.IDLE`, `status: 'IDLE'`)
    .replace(`import { UserStatus } from '../../common/constants/types';`, '');
});

// server.dto.ts - fix ChannelType usage
fixFile('apps/api/src/modules/servers/dto/server.dto.ts', c => {
  return c
    .replace(`  @ApiPropertyOptional({ enum: ChannelType, default: ChannelType.TEXT })\n  @IsOptional()\n  \n  type?: ChannelType;`, 
             `  @ApiPropertyOptional({ example: 'TEXT' })\n  @IsOptional()\n  @IsString()\n  type?: string;`)
    .replace(`import { IsString, IsOptional, MaxLength, IsUrl, IsBoolean, IsInt, Min, Max, IsEnum } from 'class-validator';`,
             `import { IsString, IsOptional, MaxLength, IsUrl, IsBoolean, IsInt, Min, Max } from 'class-validator';`);
});

// servers.service.ts - fix remaining bad fields
fixFile('apps/api/src/modules/servers/servers.service.ts', c => {
  return c
    // mode: insensitive not supported in sqlite
    .replace(/, mode: 'insensitive'/g, '')
    // Fix SERVER_MEMBER_SELECT - nick → nickname, remove non-existent bio
    .replace(
      /const SERVER_MEMBER_SELECT = \{[\s\S]*?\};/,
      `const SERVER_MEMBER_SELECT = {
  user: { select: { id: true, username: true, displayName: true, tag: true, avatarKey: true, status: true, premiumTier: true } },
  nickname: true, joinedAt: true,
  roles: { include: { role: { select: { id: true, name: true, color: true, position: true } } } },
};`
    )
    // GetUserServers - fix iconKey
    .replace(`id: true, name: true, iconKey: true, isDiscoverable: true,`, `id: true, name: true, iconKey: true, isDiscoverable: true, ownerId: true,`)
    // Fix invite include iconKey
    .replace(`iconKey: true, _count: { select: { members: true } }`,
             `iconKey: true, _count: { select: { members: true } }`)
    // Fix userBan in getBans - remove unbannedAt filter (field doesn't exist in our schema)
    .replace(`where: { serverId, unbannedAt: null }`, `where: { serverId }`)
    // Fix serverId_userId unique for ServerMember
    .replace(`where: { serverId_userId: { serverId, userId: targetId } }`,
             `where: { userId_serverId: { userId: targetId, serverId } }`)
    .replace(`where: { serverId_userId: { serverId, userId } }`,
             `where: { userId_serverId: { userId, serverId } }`)
    // same for leaveServer
    .replace(`where: { serverId_userId: { serverId, userId } }`,
             `where: { userId_serverId: { userId, serverId } }`)
    // Fix computePermissions
    .replace(`where: { serverId_userId: { serverId, userId } },`, `where: { userId_serverId: { userId, serverId } },`)
    // Fix role isDefault check
    .replace(`role.isDefault && dto.permissions`, `role.isDefault`)
    .replace(`if (role.isDefault) {`, `if (role.isDefault) {`)
    // Fix invite uses field
    .replace(`invite.usedCount >= (invite.maxUses ?? Infinity)`, `(invite.maxUses && invite.usedCount >= invite.maxUses)`)
    // Fix unbanMember update data
    .replace(`data: { reason: 'unbanned' }`, `data: {}`)
    // Fix getBans include avatarUrl
    .replace(`tag: true, avatarUrl: true } } }`, `tag: true, avatarKey: true } } }`)
    // Fix updateMemberNick
    .replace(`where: { serverId_userId: { serverId, userId: targetId } },\n      data: { nickname: nick }`,
             `where: { userId_serverId: { userId: targetId, serverId } },\n      data: { nickname: nick }`)
    // Fix delete member for kickMember
    .replace(`where: { serverId_userId: { serverId, userId: targetId } }`, `where: { userId_serverId: { userId: targetId, serverId } }`)
    // Fix getMembers serverId_userId
    .replace(`where: { serverId_userId: { serverId, userId: target }`, `where: { userId_serverId: { userId: target, serverId }`)
    // Fix assignRole member lookup
    .replace(`where: { serverId_userId: { serverId, userId: targetId } }`, `where: { userId_serverId: { userId: targetId, serverId } }`)
    // Fix removeRole member lookup (same pattern)
    .replace(/where: \{ serverId_userId: \{ serverId, userId: targetId \} \}/g, `where: { userId_serverId: { userId: targetId, serverId } }`)
    // Fix leaveServer
    .replace(/where: \{ serverId_userId: \{ serverId, userId \} \}/g, `where: { userId_serverId: { userId, serverId } }`);
});

// update-user.dto.ts - fix UserStatus import used as decorator
fixFile('apps/api/src/modules/users/dto/update-user.dto.ts', c => {
  return c
    .replace(/import \{[^}]+\} from '@prisma\/client';\n?/g, '')
    .replace(/import \{ UserStatus \} from '[^']+\/types';\n?/g, '')
    .replace(`@IsEnum(UserStatus)`, '')
    .replace(`status?: UserStatus;`, `status?: string;`)
    .replace(`customStatus`, `statusMessage`);
});

// storage.service.ts - add missing S3 forcePathStyle type cast fix
fixFile('apps/api/src/modules/storage/storage.service.ts', c => {
  return c
    .replace(
      `forcePathStyle: config.get('NODE_ENV') !== 'production', // MinIO path-style`,
      `forcePathStyle: config.get('NODE_ENV') !== 'production' ? true : false,`
    );
});

console.log('\nAll done!');
