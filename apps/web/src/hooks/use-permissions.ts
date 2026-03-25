'use client';

import { useMemo } from 'react';

// Permission bitfield constants (matches server-side Permissions enum)
const Permissions = {
  VIEW_CHANNEL: BigInt(1024),
  SEND_MESSAGES: BigInt(2048),
  MANAGE_MESSAGES: BigInt(8192),
  MANAGE_CHANNELS: BigInt(16),
  MANAGE_SERVER: BigInt(32),
  MANAGE_ROLES: BigInt(268435456),
  KICK_MEMBERS: BigInt(2),
  BAN_MEMBERS: BigInt(4),
  ADMINISTRATOR: BigInt(8),
  ATTACH_FILES: BigInt(32768),
  MENTION_EVERYONE: BigInt(131072),
  CONNECT: BigInt(1048576),
  SPEAK: BigInt(2097152),
  MUTE_MEMBERS: BigInt(4194304),
  DEAFEN_MEMBERS: BigInt(8388608),
  MOVE_MEMBERS: BigInt(16777216),
  PIN_MESSAGES: BigInt(65536),
  CREATE_INVITES: BigInt(64),
  CHANGE_NICKNAME: BigInt(67108864),
  MANAGE_NICKNAMES: BigInt(134217728),
  READ_MESSAGE_HISTORY: BigInt(65536),
  ADD_REACTIONS: BigInt(64),
  EMBED_LINKS: BigInt(16384),
} as const;

export type PermissionKey = keyof typeof Permissions;

interface Role {
  id: string;
  permissions: string; // bigint as string
  isEveryone: boolean;
}

interface MemberRole {
  roleId: string;
}

interface ChannelOverwrite {
  targetId: string;
  targetType: 'role' | 'member';
  allow: string;
  deny: string;
}

interface UsePermissionsOptions {
  serverId: string;
  userId: string;
  ownerId: string;
  roles: Role[];
  memberRoles: MemberRole[];
  channelOverwrites?: ChannelOverwrite[];
}

export function usePermissions(opts: UsePermissionsOptions) {
  const { userId, ownerId, roles, memberRoles, channelOverwrites = [] } = opts;

  const computed = useMemo(() => {
    // Owner has all permissions
    if (userId === ownerId) {
      return Object.values(Permissions).reduce((acc, p) => acc | p, BigInt(0));
    }

    const memberRoleIds = new Set(memberRoles.map((mr) => mr.roleId));

    // Start with @everyone permissions
    const everyoneRole = roles.find((r) => r.isEveryone);
    let base = everyoneRole ? BigInt(everyoneRole.permissions) : BigInt(0);

    // Apply member roles
    for (const role of roles) {
      if (role.isEveryone) continue;
      if (memberRoleIds.has(role.id)) {
        base |= BigInt(role.permissions);
      }
    }

    // ADMINISTRATOR shortcut
    if ((base & Permissions.ADMINISTRATOR) !== BigInt(0)) {
      return Object.values(Permissions).reduce((acc, p) => acc | p, BigInt(0));
    }

    if (channelOverwrites.length === 0) return base;

    // Channel-level overwrites: @everyone first
    const everyoneOverwrite = channelOverwrites.find(
      (o) => o.targetType === 'role' && o.targetId === (everyoneRole?.id ?? ''),
    );
    if (everyoneOverwrite) {
      base &= ~BigInt(everyoneOverwrite.deny);
      base |= BigInt(everyoneOverwrite.allow);
    }

    // Role-level overwrites
    let roleAllow = BigInt(0);
    let roleDeny = BigInt(0);
    for (const overwrite of channelOverwrites) {
      if (overwrite.targetType === 'role' && memberRoleIds.has(overwrite.targetId)) {
        roleDeny |= BigInt(overwrite.deny);
        roleAllow |= BigInt(overwrite.allow);
      }
    }
    base &= ~roleDeny;
    base |= roleAllow;

    // Member-specific overwrite (highest priority)
    const memberOverwrite = channelOverwrites.find(
      (o) => o.targetType === 'member' && o.targetId === userId,
    );
    if (memberOverwrite) {
      base &= ~BigInt(memberOverwrite.deny);
      base |= BigInt(memberOverwrite.allow);
    }

    return base;
  }, [userId, ownerId, roles, memberRoles, channelOverwrites]);

  const has = (permission: PermissionKey): boolean => {
    if ((computed & Permissions.ADMINISTRATOR) !== BigInt(0)) return true;
    return (computed & Permissions[permission]) !== BigInt(0);
  };

  return { has, computed, Permissions };
}
