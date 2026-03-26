// ─── Enums ────────────────────────────────────────────────────────────────────

export enum UserStatus {
  ONLINE = 'ONLINE',
  IDLE = 'IDLE',
  DND = 'DND',
  INVISIBLE = 'INVISIBLE',
  OFFLINE = 'OFFLINE',
}

export enum ChannelType {
  TEXT = 'TEXT',
  VOICE = 'VOICE',
  ANNOUNCEMENT = 'ANNOUNCEMENT',
  THREAD = 'THREAD',
  FORUM = 'FORUM',
  DM = 'DM',
  GROUP_DM = 'GROUP_DM',
}

export enum MessageType {
  DEFAULT = 'DEFAULT',
  REPLY = 'REPLY',
  SYSTEM = 'SYSTEM',
  BOOST = 'BOOST',
  MEMBER_JOIN = 'MEMBER_JOIN',
  THREAD_CREATED = 'THREAD_CREATED',
}

export enum NotificationType {
  FRIEND_REQUEST = 'FRIEND_REQUEST',
  FRIEND_ACCEPTED = 'FRIEND_ACCEPTED',
  SERVER_INVITE = 'SERVER_INVITE',
  MENTION = 'MENTION',
  REPLY = 'REPLY',
  REACTION = 'REACTION',
  SYSTEM = 'SYSTEM',
  PREMIUM = 'PREMIUM',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELED = 'CANCELED',
  PAST_DUE = 'PAST_DUE',
  INCOMPLETE = 'INCOMPLETE',
  TRIALING = 'TRIALING',
}

export enum PremiumTier {
  NONE = 'NONE',
  VORTEX_PLUS = 'VORTEX_PLUS',
  VORTEX_ULTRA = 'VORTEX_ULTRA',
}

export enum FriendRequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
}

export enum AdminRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
  SUPPORT = 'SUPPORT',
  FINANCE = 'FINANCE',
  CONTENT_REVIEWER = 'CONTENT_REVIEWER',
  TRUST_SAFETY = 'TRUST_SAFETY',
}

export enum AdminPermission {
  VIEW_DASHBOARD = 'VIEW_DASHBOARD',
  MANAGE_USERS = 'MANAGE_USERS',
  MANAGE_ROLES = 'MANAGE_ROLES',
  MANAGE_SERVERS = 'MANAGE_SERVERS',
  MANAGE_REPORTS = 'MANAGE_REPORTS',
  VIEW_AUDIT_LOGS = 'VIEW_AUDIT_LOGS',
  MODERATE_CONTENT = 'MODERATE_CONTENT',
  MANAGE_PREMIUM = 'MANAGE_PREMIUM',
  MANAGE_VERIFICATION = 'MANAGE_VERIFICATION',
  VIEW_FINANCE = 'VIEW_FINANCE',
  MANAGE_FEATURE_FLAGS = 'MANAGE_FEATURE_FLAGS',
}

export const ADMIN_ROLE_PERMISSIONS: Record<string, AdminPermission[]> = {
  [AdminRole.ADMIN]: Object.values(AdminPermission),
  [AdminRole.MODERATOR]: [
    AdminPermission.VIEW_DASHBOARD,
    AdminPermission.MANAGE_USERS,
    AdminPermission.MANAGE_SERVERS,
    AdminPermission.MANAGE_REPORTS,
    AdminPermission.VIEW_AUDIT_LOGS,
    AdminPermission.MODERATE_CONTENT,
  ],
  [AdminRole.SUPPORT]: [
    AdminPermission.VIEW_DASHBOARD,
    AdminPermission.MANAGE_REPORTS,
    AdminPermission.VIEW_AUDIT_LOGS,
  ],
  [AdminRole.FINANCE]: [
    AdminPermission.VIEW_DASHBOARD,
    AdminPermission.VIEW_FINANCE,
    AdminPermission.MANAGE_PREMIUM,
  ],
  [AdminRole.CONTENT_REVIEWER]: [
    AdminPermission.VIEW_DASHBOARD,
    AdminPermission.MANAGE_REPORTS,
    AdminPermission.MODERATE_CONTENT,
  ],
  [AdminRole.TRUST_SAFETY]: [
    AdminPermission.VIEW_DASHBOARD,
    AdminPermission.MANAGE_USERS,
    AdminPermission.MANAGE_REPORTS,
    AdminPermission.VIEW_AUDIT_LOGS,
    AdminPermission.MODERATE_CONTENT,
    AdminPermission.MANAGE_VERIFICATION,
  ],
  [AdminRole.USER]: [],
};

export enum AuditLogAction {
  SERVER_UPDATE = 'SERVER_UPDATE',
  CHANNEL_CREATE = 'CHANNEL_CREATE',
  CHANNEL_UPDATE = 'CHANNEL_UPDATE',
  CHANNEL_DELETE = 'CHANNEL_DELETE',
  MEMBER_KICK = 'MEMBER_KICK',
  MEMBER_BAN = 'MEMBER_BAN',
  MEMBER_UNBAN = 'MEMBER_UNBAN',
  MEMBER_TIMEOUT = 'MEMBER_TIMEOUT',
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_UPDATE = 'ROLE_UPDATE',
  ROLE_DELETE = 'ROLE_DELETE',
  MESSAGE_DELETE = 'MESSAGE_DELETE',
  MESSAGE_BULK_DELETE = 'MESSAGE_BULK_DELETE',
  INVITE_CREATE = 'INVITE_CREATE',
  INVITE_DELETE = 'INVITE_DELETE',
  BOT_ADD = 'BOT_ADD',
}

export enum ModerationActionType {
  WARN = 'WARN',
  MUTE = 'MUTE',
  TIMEOUT = 'TIMEOUT',
  SUSPEND = 'SUSPEND',
  BAN = 'BAN',
}

export const MODERATION_ACTION_LABELS: Record<ModerationActionType, string> = {
  [ModerationActionType.WARN]: 'Uyarı',
  [ModerationActionType.MUTE]: 'Sustur',
  [ModerationActionType.TIMEOUT]: 'Zaman Aşımı',
  [ModerationActionType.SUSPEND]: 'Askıya Al',
  [ModerationActionType.BAN]: 'Yasakla',
};

// ─── Appeal Status ────────────────────────────────────────────────────────────

export enum AppealStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DENIED = 'DENIED',
  WITHDRAWN = 'WITHDRAWN',
}

export const APPEAL_STATUS_LABELS: Record<AppealStatus, string> = {
  [AppealStatus.PENDING]: 'Bekliyor',
  [AppealStatus.APPROVED]: 'Onaylandı',
  [AppealStatus.DENIED]: 'Reddedildi',
  [AppealStatus.WITHDRAWN]: 'Geri Çekildi',
};

// ─── Verification Request ─────────────────────────────────────────────────────

export enum VerificationRequestType {
  USER = 'USER',
  SERVER = 'SERVER',
  CREATOR = 'CREATOR',
  OFFICIAL = 'OFFICIAL',
}

export const VERIFICATION_TYPE_LABELS: Record<VerificationRequestType, string> = {
  [VerificationRequestType.USER]: 'Kullanıcı',
  [VerificationRequestType.SERVER]: 'Sunucu',
  [VerificationRequestType.CREATOR]: 'İçerik Üretici',
  [VerificationRequestType.OFFICIAL]: 'Resmi Kurum',
};

export enum VerificationRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DENIED = 'DENIED',
  WITHDRAWN = 'WITHDRAWN',
}

export const VERIFICATION_STATUS_LABELS: Record<VerificationRequestStatus, string> = {
  [VerificationRequestStatus.PENDING]: 'Bekliyor',
  [VerificationRequestStatus.APPROVED]: 'Onaylandı',
  [VerificationRequestStatus.DENIED]: 'Reddedildi',
  [VerificationRequestStatus.WITHDRAWN]: 'Geri Çekildi',
};

// ─── Link Moderation ─────────────────────────────────────────────────────────

export enum LinkDomainAction {
  ALLOW = 'ALLOW',
  BLOCK = 'BLOCK',
}

export const LINK_DOMAIN_ACTION_LABELS: Record<LinkDomainAction, string> = {
  [LinkDomainAction.ALLOW]: 'İzin Ver',
  [LinkDomainAction.BLOCK]: 'Engelle',
};

export enum LinkReportStatus {
  PENDING = 'PENDING',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

export const LINK_REPORT_STATUS_LABELS: Record<LinkReportStatus, string> = {
  [LinkReportStatus.PENDING]: 'Bekliyor',
  [LinkReportStatus.RESOLVED]: 'Çözüldü',
  [LinkReportStatus.DISMISSED]: 'Reddedildi',
};

// ─── Content Review ──────────────────────────────────────────────────────────

export enum ContentReviewType {
  AVATAR = 'AVATAR',
  BANNER = 'BANNER',
  SERVER_ICON = 'SERVER_ICON',
  BIO = 'BIO',
  SOCIAL_LINK = 'SOCIAL_LINK',
  IMAGE = 'IMAGE',
}

export const CONTENT_REVIEW_TYPE_LABELS: Record<ContentReviewType, string> = {
  [ContentReviewType.AVATAR]: 'Avatar',
  [ContentReviewType.BANNER]: 'Banner',
  [ContentReviewType.SERVER_ICON]: 'Sunucu İkonu',
  [ContentReviewType.BIO]: 'Biyografi',
  [ContentReviewType.SOCIAL_LINK]: 'Sosyal Link',
  [ContentReviewType.IMAGE]: 'Görsel',
};

export enum ContentReviewStatus {
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export const CONTENT_REVIEW_STATUS_LABELS: Record<ContentReviewStatus, string> = {
  [ContentReviewStatus.PENDING]: 'Bekliyor',
  [ContentReviewStatus.IN_REVIEW]: 'İnceleniyor',
  [ContentReviewStatus.APPROVED]: 'Onaylandı',
  [ContentReviewStatus.REJECTED]: 'Reddedildi',
};

// ─── Abuse / Security ────────────────────────────────────────────────────────

export enum AbuseIncidentType {
  SPAM = 'SPAM',
  MULTI_ACCOUNT = 'MULTI_ACCOUNT',
  INVITE_ABUSE = 'INVITE_ABUSE',
  FAKE_REPORT = 'FAKE_REPORT',
  FAKE_VERIFICATION = 'FAKE_VERIFICATION',
  OTHER = 'OTHER',
}

export const ABUSE_TYPE_LABELS: Record<AbuseIncidentType, string> = {
  [AbuseIncidentType.SPAM]: 'Spam',
  [AbuseIncidentType.MULTI_ACCOUNT]: 'Çoklu Hesap',
  [AbuseIncidentType.INVITE_ABUSE]: 'Davet Suistimali',
  [AbuseIncidentType.FAKE_REPORT]: 'Sahte Rapor',
  [AbuseIncidentType.FAKE_VERIFICATION]: 'Sahte Doğrulama',
  [AbuseIncidentType.OTHER]: 'Diğer',
};

export enum AbuseIncidentStatus {
  OPEN = 'OPEN',
  INVESTIGATING = 'INVESTIGATING',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

export const ABUSE_STATUS_LABELS: Record<AbuseIncidentStatus, string> = {
  [AbuseIncidentStatus.OPEN]: 'Açık',
  [AbuseIncidentStatus.INVESTIGATING]: 'İnceleniyor',
  [AbuseIncidentStatus.RESOLVED]: 'Çözüldü',
  [AbuseIncidentStatus.DISMISSED]: 'Reddedildi',
};

export enum AbuseSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export const ABUSE_SEVERITY_LABELS: Record<AbuseSeverity, string> = {
  [AbuseSeverity.LOW]: 'Düşük',
  [AbuseSeverity.MEDIUM]: 'Orta',
  [AbuseSeverity.HIGH]: 'Yüksek',
  [AbuseSeverity.CRITICAL]: 'Kritik',
};

// ─── Permission Flags (BitField) ──────────────────────────────────────────────

export const Permission = {
  CREATE_INSTANT_INVITE: 1n << 0n,
  KICK_MEMBERS: 1n << 1n,
  BAN_MEMBERS: 1n << 2n,
  ADMINISTRATOR: 1n << 3n,
  MANAGE_CHANNELS: 1n << 4n,
  MANAGE_SERVER: 1n << 5n,
  ADD_REACTIONS: 1n << 6n,
  VIEW_AUDIT_LOG: 1n << 7n,
  PRIORITY_SPEAKER: 1n << 8n,
  STREAM: 1n << 9n,
  VIEW_CHANNEL: 1n << 10n,
  SEND_MESSAGES: 1n << 11n,
  SEND_TTS_MESSAGES: 1n << 12n,
  MANAGE_MESSAGES: 1n << 13n,
  EMBED_LINKS: 1n << 14n,
  ATTACH_FILES: 1n << 15n,
  READ_MESSAGE_HISTORY: 1n << 16n,
  MENTION_EVERYONE: 1n << 17n,
  USE_EXTERNAL_EMOJIS: 1n << 18n,
  VIEW_SERVER_INSIGHTS: 1n << 19n,
  CONNECT: 1n << 20n,
  SPEAK: 1n << 21n,
  MUTE_MEMBERS: 1n << 22n,
  DEAFEN_MEMBERS: 1n << 23n,
  MOVE_MEMBERS: 1n << 24n,
  USE_VAD: 1n << 25n,
  CHANGE_NICKNAME: 1n << 26n,
  MANAGE_NICKNAMES: 1n << 27n,
  MANAGE_ROLES: 1n << 28n,
  MANAGE_WEBHOOKS: 1n << 29n,
  MANAGE_EXPRESSIONS: 1n << 30n,
  REQUEST_TO_SPEAK: 1n << 31n,
  MANAGE_EVENTS: 1n << 32n,
  MANAGE_THREADS: 1n << 33n,
  CREATE_PUBLIC_THREADS: 1n << 34n,
  CREATE_PRIVATE_THREADS: 1n << 35n,
  SEND_MESSAGES_IN_THREADS: 1n << 38n,
  TIME_OUT_MEMBERS: 1n << 40n,
} as const;

export type PermissionKey = keyof typeof Permission;

// ─── Server Boost ─────────────────────────────────────────────────────────────

export const SERVER_BOOST_LEVELS = {
  0: { minBoosts: 0, extraEmojiSlots: 0, maxBitrate: 96000, maxFileSize: 8 * 1024 * 1024 },
  1: { minBoosts: 2, extraEmojiSlots: 50, maxBitrate: 128000, maxFileSize: 8 * 1024 * 1024 },
  2: { minBoosts: 7, extraEmojiSlots: 100, maxBitrate: 256000, maxFileSize: 50 * 1024 * 1024, banner: true },
  3: { minBoosts: 14, extraEmojiSlots: 250, maxBitrate: 384000, maxFileSize: 100 * 1024 * 1024, banner: true, vanityUrl: true },
} as const;

export type BoostLevel = keyof typeof SERVER_BOOST_LEVELS;

// ─── Premium Tier Limits ──────────────────────────────────────────────────────

export const PREMIUM_LIMITS = {
  [PremiumTier.NONE]: { uploadMb: 8, boosts: 0, animatedAvatar: false, profileBanner: false },
  [PremiumTier.VORTEX_PLUS]: { uploadMb: 50, boosts: 2, animatedAvatar: true, profileBanner: true },
  [PremiumTier.VORTEX_ULTRA]: { uploadMb: 500, boosts: 4, animatedAvatar: true, profileBanner: true, animatedName: true, nameEffect: true, customTag: true },
} as const;

// ─── User ─────────────────────────────────────────────────────────────────────

export interface IUser {
  id: string;
  username: string;
  displayName: string;
  tag: string; // discriminator #0000 or unique handle
  email: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  status: UserStatus;
  statusMessage: string | null;
  premiumTier: PremiumTier;
  premiumSince: string | null;
  bio: string | null;
  accentColor: string | null;
  badges: string[];
  createdAt: string;
}

export interface IUserPublic
  extends Pick<IUser, 'id' | 'username' | 'displayName' | 'tag' | 'avatarUrl' | 'bannerUrl' | 'status' | 'premiumTier' | 'badges' | 'accentColor'> {
  bio: string | null;
}

// ─── Server ───────────────────────────────────────────────────────────────────

export interface IServer {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  bannerUrl: string | null;
  splashUrl: string | null;
  ownerId: string;
  boostCount: number;
  boostLevel: BoostLevel;
  vanityUrl: string | null;
  isDiscoverable: boolean;
  memberCount: number;
  createdAt: string;
}

export interface IServerMember {
  userId: string;
  serverId: string;
  nickname: string | null;
  roles: IRole[];
  joinedAt: string;
  timedOutUntil: string | null;
  user: IUserPublic;
}

export interface IRole {
  id: string;
  serverId: string;
  name: string;
  color: number;
  position: number;
  permissions: string; // BigInt serialized as string
  hoist: boolean;
  mentionable: boolean;
  isDefault: boolean;
}

// ─── Channel ──────────────────────────────────────────────────────────────────

export interface IChannelCategory {
  id: string;
  serverId: string;
  name: string;
  position: number;
  channels: IChannel[];
}

export interface IChannel {
  id: string;
  serverId: string | null;
  categoryId: string | null;
  name: string;
  type: ChannelType;
  position: number;
  topic: string | null;
  slowMode: number;
  bitrate: number;
  userLimit: number;
  isNsfw: boolean;
  lastMessageId: string | null;
  lastMessageAt: string | null;
  unreadCount?: number;
  hasMention?: boolean;
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export interface IMessage {
  id: string;
  channelId: string;
  author: IUserPublic;
  content: string;
  type: MessageType;
  replyToId: string | null;
  replyTo: IMessagePreview | null;
  attachments: IAttachment[];
  reactions: IReaction[];
  isPinned: boolean;
  isEdited: boolean;
  editedAt: string | null;
  threadId: string | null;
  createdAt: string;
}

export interface IMessagePreview {
  id: string;
  content: string;
  author: Pick<IUserPublic, 'id' | 'displayName' | 'avatarUrl'>;
}

export interface IAttachment {
  id: string;
  url: string;
  filename: string;
  size: number;
  contentType: string;
  width: number | null;
  height: number | null;
}

export interface IReaction {
  emoji: string;
  count: number;
  me: boolean;
}

// ─── DM ───────────────────────────────────────────────────────────────────────

export interface IDMRoom {
  id: string;
  type: ChannelType.DM | ChannelType.GROUP_DM;
  name: string | null;
  iconUrl: string | null;
  members: IUserPublic[];
  lastMessageAt: string | null;
  unreadCount: number;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface INotification {
  id: string;
  type: NotificationType;
  read: boolean;
  actorId: string | null;
  actor: IUserPublic | null;
  title: string;
  body: string;
  linkUrl: string | null;
  createdAt: string;
}

// ─── Socket Events ────────────────────────────────────────────────────────────

export interface SocketEvents {
  // Server → Client
  'message:new': { message: IMessage };
  'message:update': { message: Partial<IMessage> & { id: string; channelId: string } };
  'message:delete': { messageId: string; channelId: string };
  'typing:start': { userId: string; channelId: string };
  'typing:stop': { userId: string; channelId: string };
  'user:update': { user: Partial<IUserPublic> & { id: string } };
  'server:update': { server: Partial<IServer> & { id: string } };
  'channel:update': { channel: Partial<IChannel> & { id: string } };
  'member:join': { serverId: string; member: IServerMember };
  'member:leave': { serverId: string; userId: string };
  'voice:join': { channelId: string; userId: string; user: IUserPublic };
  'voice:leave': { channelId: string; userId: string };
  'voice:signal': { from: string; to: string; signal: unknown };
  'notification:new': { notification: INotification };
  'boost:new': { serverId: string; userId: string; boostLevel: BoostLevel };
  
  // Client → Server
  'channel:join': { channelId: string };
  'channel:leave': { channelId: string };
  'typing': { channelId: string };
  'voice:signal:send': { to: string; signal: unknown };
}

// ─── API Response Wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    hasMore?: boolean;
  };
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}

export interface CursorPagination {
  cursor?: string;
  limit?: number;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

// ─── Game Activity / Presence ─────────────────────────────────────────────────

export enum GameActivityType {
  PLAYING = 'PLAYING',
  STREAMING = 'STREAMING',
  LISTENING = 'LISTENING',
  WATCHING = 'WATCHING',
  COMPETING = 'COMPETING',
  CUSTOM = 'CUSTOM',
}

export enum PartyStatus {
  NONE = 'NONE',
  LOOKING_FOR_DUO = 'LOOKING_FOR_DUO',
  LOOKING_FOR_PARTY = 'LOOKING_FOR_PARTY',
  IN_PARTY = 'IN_PARTY',
  IN_MATCH = 'IN_MATCH',
  OPEN_TO_PLAY = 'OPEN_TO_PLAY',
}

export interface IGameActivity {
  type: GameActivityType;
  name: string;
  details?: string;
  state?: string;
  startedAt: string;
  largeImageUrl?: string;
  smallImageUrl?: string;
  partySize?: number;
  partyMax?: number;
}

// ─── Voice Room ───────────────────────────────────────────────────────────────

export enum VoiceRoomTheme {
  DEFAULT = 'DEFAULT',
  CHILL = 'CHILL',
  DUO = 'DUO',
  RANKED = 'RANKED',
  PARTY = 'PARTY',
  MUSIC = 'MUSIC',
}

export interface IVoiceParticipant {
  userId: string;
  user: IUserPublic;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  isStreaming: boolean;
  isVideoOn: boolean;
}

// ─── Cosmetic Shop ────────────────────────────────────────────────────────────

export enum CosmeticType {
  AVATAR_FRAME = 'AVATAR_FRAME',
  NAME_EFFECT = 'NAME_EFFECT',
  TAG_STYLE = 'TAG_STYLE',
  PROFILE_THEME = 'PROFILE_THEME',
  BADGE = 'BADGE',
  BANNER = 'BANNER',
}

export enum CosmeticRarity {
  COMMON = 'COMMON',
  UNCOMMON = 'UNCOMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export interface ICosmeticItem {
  id: string;
  key: string;
  name: string;
  description: string | null;
  type: CosmeticType;
  rarity: CosmeticRarity;
  requiredTier: PremiumTier;
  previewUrl: string | null;
  previewConfig?: Record<string, string>;
  price: number; // 0 = included with tier
  isLimited: boolean;
  availableUntil?: string | null;
  createdAt: string;
}

export interface IUserEntitlement {
  id: string;
  userId: string;
  cosmeticId: string;
  cosmetic: ICosmeticItem;
  source: 'subscription' | 'purchase' | 'gift' | 'reward';
  expiresAt: string | null;
  grantedAt: string;
}

export interface IActiveCosmetics {
  avatarFrame: string | null;   // cosmetic key
  nameEffect: string | null;
  tagStyle: string | null;
  profileTheme: string | null;
  activeBadges: string[];
  banner: string | null;
}
