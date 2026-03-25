/**
 * Local string-enum constants to replace @prisma/client enum imports
 * (SQLite edition — all enums converted to String in schema)
 */

export const ChannelType = {
  TEXT: 'TEXT',
  VOICE: 'VOICE',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
  STAGE: 'STAGE',
  THREAD: 'THREAD',
  CATEGORY: 'CATEGORY',
} as const;

export const MessageType = {
  DEFAULT: 'DEFAULT',
  SYSTEM: 'SYSTEM',
  REPLY: 'REPLY',
  THREAD_START: 'THREAD_START',
} as const;

export const UserStatus = {
  ONLINE: 'ONLINE',
  IDLE: 'IDLE',
  DO_NOT_DISTURB: 'DO_NOT_DISTURB',
  INVISIBLE: 'INVISIBLE',
  OFFLINE: 'OFFLINE',
} as const;

export const PremiumTier = {
  NONE: 'NONE',
  BASIC: 'BASIC',
  STANDARD: 'STANDARD',
  PREMIUM: 'PREMIUM',
} as const;

export const FriendRequestStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
} as const;

export const NotificationType = {
  FRIEND_REQUEST: 'FRIEND_REQUEST',
  FRIEND_ACCEPTED: 'FRIEND_ACCEPTED',
  MESSAGE_MENTION: 'MESSAGE_MENTION',
  SERVER_INVITE: 'SERVER_INVITE',
  SYSTEM: 'SYSTEM',
} as const;

export const DMRoomType = {
  DIRECT: 'DIRECT',
  GROUP: 'GROUP',
} as const;

export const SubscriptionStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  CANCELED: 'CANCELED',
  PAST_DUE: 'PAST_DUE',
  UNPAID: 'UNPAID',
  INCOMPLETE: 'INCOMPLETE',
  INCOMPLETE_EXPIRED: 'INCOMPLETE_EXPIRED',
  TRIALING: 'TRIALING',
} as const;

export const ServerBoostLevel = {
  NONE: 0,
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
} as const;
