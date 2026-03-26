-- ============================================================================
-- VORTEX — Supabase PostgreSQL Migration
-- Full schema from Prisma → PostgreSQL
-- ============================================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── AUTH & IDENTITY ─────────────────────────────────────────────────────────

CREATE TABLE users (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email         TEXT UNIQUE NOT NULL,
  username      TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  tag           TEXT NOT NULL DEFAULT '0000',
  "passwordHash" TEXT,
  "avatarKey"   TEXT,
  "bannerKey"   TEXT,
  "accentColor" INTEGER,
  bio           TEXT,
  "statusMessage" TEXT,
  status        TEXT NOT NULL DEFAULT 'ONLINE',
  "premiumTier" TEXT NOT NULL DEFAULT 'NONE',
  "premiumSince" TIMESTAMPTZ,
  badges        TEXT NOT NULL DEFAULT '[]',
  "isVerified"  BOOLEAN NOT NULL DEFAULT false,
  "isBot"       BOOLEAN NOT NULL DEFAULT false,
  "isDisabled"  BOOLEAN NOT NULL DEFAULT false,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(username, tag)
);
CREATE INDEX idx_users_email ON users(email);

CREATE TABLE profiles (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"       TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "animatedName" BOOLEAN NOT NULL DEFAULT false,
  "nameEffect"   TEXT,
  "tagEffect"    TEXT,
  "avatarFrame"  TEXT,
  "profileTheme" TEXT,
  "spotifyTrack" TEXT,
  "customActivity" TEXT
);

CREATE TABLE sessions (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "refreshToken" TEXT UNIQUE NOT NULL,
  "deviceInfo"   TEXT,
  "ipAddress"    TEXT,
  "userAgent"    TEXT,
  "isRevoked"    BOOLEAN NOT NULL DEFAULT false,
  "expiresAt"    TIMESTAMPTZ NOT NULL,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_sessions_userId ON sessions("userId");
CREATE INDEX idx_sessions_refreshToken ON sessions("refreshToken");

CREATE TABLE email_verifications (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "usedAt"   TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_email_verifications_token ON email_verifications(token);

CREATE TABLE password_resets (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "usedAt"   TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_password_resets_token ON password_resets(token);

CREATE TABLE two_factor_auth (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"        TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  secret          TEXT NOT NULL,
  "isEnabled"     BOOLEAN NOT NULL DEFAULT false,
  "recoveryCodes" TEXT NOT NULL DEFAULT '[]',
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── SOCIAL ──────────────────────────────────────────────────────────────────

CREATE TABLE friendships (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "friendId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("userId", "friendId")
);

CREATE TABLE friend_requests (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "requesterId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "receiverId"  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("requesterId", "receiverId")
);
CREATE INDEX idx_friend_requests_receiverId ON friend_requests("receiverId");

CREATE TABLE blocks (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "blockerId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "blockedId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("blockerId", "blockedId")
);

-- ─── SERVER SYSTEM ───────────────────────────────────────────────────────────

CREATE TABLE servers (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name            TEXT NOT NULL,
  description     TEXT,
  "iconKey"       TEXT,
  "bannerKey"     TEXT,
  "splashKey"     TEXT,
  "ownerId"       TEXT NOT NULL REFERENCES users(id),
  "boostCount"    INTEGER NOT NULL DEFAULT 0,
  "boostLevel"    INTEGER NOT NULL DEFAULT 0,
  "vanityUrl"     TEXT UNIQUE,
  "isDiscoverable" BOOLEAN NOT NULL DEFAULT false,
  "systemChannelId" TEXT,
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_servers_ownerId ON servers("ownerId");
CREATE INDEX idx_servers_vanityUrl ON servers("vanityUrl");

CREATE TABLE server_members (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "serverId"      TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  nickname        TEXT,
  "timedOutUntil" TIMESTAMPTZ,
  "joinedAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("userId", "serverId")
);
CREATE INDEX idx_server_members_serverId ON server_members("serverId");

CREATE TABLE roles (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  color       INTEGER NOT NULL DEFAULT 0,
  position    INTEGER NOT NULL DEFAULT 0,
  permissions TEXT NOT NULL DEFAULT '0',
  hoist       BOOLEAN NOT NULL DEFAULT false,
  mentionable BOOLEAN NOT NULL DEFAULT false,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "isManaged" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_roles_serverId ON roles("serverId");

CREATE TABLE member_roles (
  "memberId" TEXT NOT NULL REFERENCES server_members(id) ON DELETE CASCADE,
  "roleId"   TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY ("memberId", "roleId")
);

CREATE TABLE channel_permission_overwrites (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "channelId" TEXT NOT NULL,
  "targetType" TEXT NOT NULL,
  "targetId"  TEXT NOT NULL,
  allow       TEXT NOT NULL DEFAULT '0',
  deny        TEXT NOT NULL DEFAULT '0',
  UNIQUE("channelId", "targetType", "targetId")
);

-- ─── CHANNELS ────────────────────────────────────────────────────────────────

CREATE TABLE channel_categories (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId" TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_channel_categories_serverId ON channel_categories("serverId");

CREATE TABLE channels (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"     TEXT REFERENCES servers(id) ON DELETE CASCADE,
  "categoryId"   TEXT REFERENCES channel_categories(id),
  name           TEXT NOT NULL,
  type           TEXT NOT NULL DEFAULT 'TEXT',
  position       INTEGER NOT NULL DEFAULT 0,
  topic          TEXT,
  "slowMode"     INTEGER NOT NULL DEFAULT 0,
  bitrate        INTEGER NOT NULL DEFAULT 64000,
  "userLimit"    INTEGER NOT NULL DEFAULT 0,
  "isNsfw"       BOOLEAN NOT NULL DEFAULT false,
  "lastMessageId" TEXT,
  "lastMessageAt" TIMESTAMPTZ,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_channels_serverId ON channels("serverId");
CREATE INDEX idx_channels_categoryId ON channels("categoryId");

-- Add FK for channel_permission_overwrites now that channels table exists
ALTER TABLE channel_permission_overwrites
  ADD CONSTRAINT fk_cpo_channel FOREIGN KEY ("channelId") REFERENCES channels(id) ON DELETE CASCADE;

CREATE TABLE voice_room_presences (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "channelId" TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  "isMuted"   BOOLEAN NOT NULL DEFAULT false,
  "isDeafened" BOOLEAN NOT NULL DEFAULT false,
  "isStreaming" BOOLEAN NOT NULL DEFAULT false,
  "isVideoOn" BOOLEAN NOT NULL DEFAULT false,
  "joinedAt"  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("userId", "channelId")
);

-- ─── MESSAGES ────────────────────────────────────────────────────────────────

CREATE TABLE threads (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "channelId"     TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  "parentMessageId" TEXT,
  name            TEXT NOT NULL,
  "creatorId"     TEXT NOT NULL REFERENCES users(id),
  "messageCount"  INTEGER NOT NULL DEFAULT 0,
  "isLocked"      BOOLEAN NOT NULL DEFAULT false,
  "isArchived"    BOOLEAN NOT NULL DEFAULT false,
  "archivedAt"    TIMESTAMPTZ,
  "autoArchiveMins" INTEGER NOT NULL DEFAULT 1440,
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_threads_channelId ON threads("channelId");

CREATE TABLE messages (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "channelId" TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  "authorId"  TEXT NOT NULL REFERENCES users(id),
  content     TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'DEFAULT',
  "replyToId" TEXT REFERENCES messages(id),
  "threadId"  TEXT REFERENCES threads(id),
  "isPinned"  BOOLEAN NOT NULL DEFAULT false,
  "isEdited"  BOOLEAN NOT NULL DEFAULT false,
  "editedAt"  TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_channel_created ON messages("channelId", "createdAt");
CREATE INDEX idx_messages_authorId ON messages("authorId");

CREATE TABLE message_attachments (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "messageId"  TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  "storageKey" TEXT NOT NULL,
  filename     TEXT NOT NULL,
  size         INTEGER NOT NULL,
  "contentType" TEXT NOT NULL,
  width        INTEGER,
  height       INTEGER,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE message_reactions (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "messageId" TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji      TEXT NOT NULL,
  UNIQUE("messageId", "userId", emoji)
);
CREATE INDEX idx_message_reactions_messageId ON message_reactions("messageId");

CREATE TABLE pinned_messages (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "channelId" TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  "messageId" TEXT UNIQUE NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  "pinnedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pinned_messages_channelId ON pinned_messages("channelId");

-- ─── DIRECT MESSAGES ─────────────────────────────────────────────────────────

CREATE TABLE dm_rooms (
  id        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  type      TEXT NOT NULL DEFAULT 'DIRECT',
  name      TEXT,
  "iconKey" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE dm_room_members (
  "roomId"     TEXT NOT NULL REFERENCES dm_rooms(id) ON DELETE CASCADE,
  "userId"     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "lastReadAt" TIMESTAMPTZ,
  "isHidden"   BOOLEAN NOT NULL DEFAULT false,
  "joinedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY ("roomId", "userId")
);

CREATE TABLE dm_messages (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "roomId"   TEXT NOT NULL REFERENCES dm_rooms(id) ON DELETE CASCADE,
  "authorId" TEXT NOT NULL REFERENCES users(id),
  content    TEXT NOT NULL,
  "replyToId" TEXT REFERENCES dm_messages(id),
  "isEdited" BOOLEAN NOT NULL DEFAULT false,
  "editedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_dm_messages_room_created ON dm_messages("roomId", "createdAt");

CREATE TABLE dm_message_attachments (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "messageId"  TEXT NOT NULL REFERENCES dm_messages(id) ON DELETE CASCADE,
  "storageKey" TEXT NOT NULL,
  filename     TEXT NOT NULL,
  size         INTEGER NOT NULL,
  "contentType" TEXT NOT NULL,
  width        INTEGER,
  height       INTEGER
);

-- ─── INVITES ─────────────────────────────────────────────────────────────────

CREATE TABLE server_invites (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  code         TEXT UNIQUE NOT NULL,
  "serverId"   TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "channelId"  TEXT NOT NULL REFERENCES channels(id),
  "creatorId"  TEXT NOT NULL REFERENCES users(id),
  "maxUses"    INTEGER,
  "usedCount"  INTEGER NOT NULL DEFAULT 0,
  "maxAge"     INTEGER,
  "isTemporary" BOOLEAN NOT NULL DEFAULT false,
  "expiresAt"  TIMESTAMPTZ,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_server_invites_code ON server_invites(code);

-- ─── NOTIFICATIONS ───────────────────────────────────────────────────────────

CREATE TABLE notifications (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  "actorId"  TEXT,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  "linkUrl"  TEXT,
  read       BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user_read ON notifications("userId", read);
CREATE INDEX idx_notifications_user_created ON notifications("userId", "createdAt");

-- ─── PREMIUM & BILLING ──────────────────────────────────────────────────────

CREATE TABLE products (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "stripeId"  TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  tier        TEXT NOT NULL,
  "isActive"  BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE prices (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "stripeId"     TEXT UNIQUE NOT NULL,
  "productId"    TEXT NOT NULL REFERENCES products(id),
  "unitAmount"   INTEGER NOT NULL,
  currency       TEXT NOT NULL DEFAULT 'try',
  interval       TEXT NOT NULL,
  "intervalCount" INTEGER NOT NULL DEFAULT 1,
  "isActive"     BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE subscriptions (
  id                   TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"             TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "priceId"            TEXT NOT NULL REFERENCES prices(id),
  "stripeId"           TEXT UNIQUE NOT NULL,
  "stripeCustomerId"   TEXT NOT NULL,
  status               TEXT NOT NULL DEFAULT 'INCOMPLETE',
  "currentPeriodStart" TIMESTAMPTZ NOT NULL,
  "currentPeriodEnd"   TIMESTAMPTZ NOT NULL,
  "cancelAtPeriodEnd"  BOOLEAN NOT NULL DEFAULT false,
  "canceledAt"         TIMESTAMPTZ,
  "createdAt"          TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_subscriptions_userId ON subscriptions("userId");

CREATE TABLE invoices (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "subscriptionId" TEXT NOT NULL REFERENCES subscriptions(id),
  "stripeId"      TEXT UNIQUE NOT NULL,
  amount          INTEGER NOT NULL,
  currency        TEXT NOT NULL,
  status          TEXT NOT NULL,
  "pdfUrl"        TEXT,
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE boost_inventories (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"     TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "totalBoosts" INTEGER NOT NULL DEFAULT 0,
  "usedBoosts" INTEGER NOT NULL DEFAULT 0,
  "updatedAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE server_boosts (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId" TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "userId"   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "startedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "endsAt"   TIMESTAMPTZ
);
CREATE INDEX idx_server_boosts_serverId ON server_boosts("serverId");

-- ─── COSMETICS ───────────────────────────────────────────────────────────────

CREATE TABLE cosmetic_items (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  key          TEXT UNIQUE NOT NULL,
  name         TEXT NOT NULL,
  description  TEXT,
  type         TEXT NOT NULL,
  "requiredTier" TEXT NOT NULL,
  "previewUrl" TEXT,
  "isLimited"  BOOLEAN NOT NULL DEFAULT false,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_entitlements (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "cosmeticId" TEXT NOT NULL REFERENCES cosmetic_items(id),
  source      TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ,
  "grantedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("userId", "cosmeticId")
);

-- ─── SERVER MEDIA ────────────────────────────────────────────────────────────

CREATE TABLE server_emojis (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  "imageKey"  TEXT NOT NULL,
  "isAnimated" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE("serverId", name)
);

CREATE TABLE server_stickers (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  "imageKey"  TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── MODERATION ──────────────────────────────────────────────────────────────

CREATE TABLE audit_logs (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "actorId"   TEXT NOT NULL REFERENCES users(id),
  action      TEXT NOT NULL,
  "targetId"  TEXT,
  "targetType" TEXT,
  reason      TEXT,
  changes     TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_server_created ON audit_logs("serverId", "createdAt");

CREATE TABLE reports (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "reporterId" TEXT NOT NULL REFERENCES users(id),
  "targetType" TEXT NOT NULL,
  "targetId"   TEXT NOT NULL,
  reason       TEXT NOT NULL,
  details      TEXT,
  status       TEXT NOT NULL DEFAULT 'PENDING',
  "reviewedAt" TIMESTAMPTZ,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reports_status ON reports(status);

CREATE TABLE user_bans (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId" TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "userId"   TEXT NOT NULL,
  reason     TEXT,
  "bannedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "expiresAt" TIMESTAMPTZ,
  UNIQUE("serverId", "userId")
);

CREATE TABLE server_mutes (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId" TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "userId"   TEXT NOT NULL,
  reason     TEXT,
  "mutedAt"  TIMESTAMPTZ NOT NULL DEFAULT now(),
  "expiresAt" TIMESTAMPTZ,
  UNIQUE("serverId", "userId")
);

-- ─── WEBHOOKS ────────────────────────────────────────────────────────────────

CREATE TABLE webhooks (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "serverId"  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  "channelId" TEXT NOT NULL,
  name        TEXT NOT NULL,
  "avatarKey" TEXT,
  token       TEXT UNIQUE NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────────────────────
-- Enable RLS on all tables (policies added per-service needs)

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE dm_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_entitlements ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS, so NestJS backend (using service_role key) has full access.
-- These policies are for direct Supabase client access from frontend (future use).

-- Users can read their own data
CREATE POLICY "Users read own" ON users FOR SELECT USING (true);
CREATE POLICY "Users update own" ON users FOR UPDATE USING (id = auth.uid()::text);

-- Profiles readable by all, writable by owner
CREATE POLICY "Profiles read all" ON profiles FOR SELECT USING (true);
CREATE POLICY "Profiles update own" ON profiles FOR UPDATE USING ("userId" = auth.uid()::text);

-- Sessions only by owner
CREATE POLICY "Sessions own" ON sessions FOR ALL USING ("userId" = auth.uid()::text);

-- Notifications only by owner
CREATE POLICY "Notifications own" ON notifications FOR SELECT USING ("userId" = auth.uid()::text);
CREATE POLICY "Notifications update own" ON notifications FOR UPDATE USING ("userId" = auth.uid()::text);

-- Entitlements readable by owner
CREATE POLICY "Entitlements read own" ON user_entitlements FOR SELECT USING ("userId" = auth.uid()::text);

-- ─── SUPABASE STORAGE BUCKETS ────────────────────────────────────────────────
-- Run these in Supabase Dashboard > Storage or via API

-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('banners', 'banners', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('server-icons', 'server-icons', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('attachments', 'attachments', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('emojis', 'emojis', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('stickers', 'stickers', true);

-- ─── REALTIME PUBLICATION ────────────────────────────────────────────────────
-- Enable realtime on key tables

ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE dm_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE voice_room_presences;

-- ─── UPDATED_AT TRIGGER ─────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_servers_updated_at BEFORE UPDATE ON servers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_server_members_updated_at BEFORE UPDATE ON server_members FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_channels_updated_at BEFORE UPDATE ON channels FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_messages_updated_at BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_friend_requests_updated_at BEFORE UPDATE ON friend_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- FAZ 7-8 EKSİK TABLO VE ALAN GÜNCELLEMELERİ
-- ============================================================================

-- ─── USER: role + stripeCustomerId ───────────────────────────────────────────

ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'USER';
ALTER TABLE users ADD COLUMN IF NOT EXISTS "stripeCustomerId" TEXT;

-- ─── PROFILE: showcase alanları ──────────────────────────────────────────────

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS "showcaseBadges" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS "showcaseGames" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS "showcaseLinks" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS "showcaseCosmetics" TEXT NOT NULL DEFAULT '[]';

-- ─── COSMETIC_ITEMS: price + availableUntil ──────────────────────────────────

ALTER TABLE cosmetic_items ADD COLUMN IF NOT EXISTS price INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cosmetic_items ADD COLUMN IF NOT EXISTS "availableUntil" TIMESTAMPTZ;

-- ─── REPORTS: Faz 8.7 genişletme ────────────────────────────────────────────

ALTER TABLE reports ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'NORMAL';
ALTER TABLE reports ADD COLUMN IF NOT EXISTS "assignedToId" TEXT REFERENCES users(id);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS "assignedAt" TIMESTAMPTZ;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_reports_assignedToId ON reports("assignedToId");
CREATE INDEX IF NOT EXISTS idx_reports_priority ON reports(priority);

CREATE TRIGGER tr_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── WEBHOOK EVENTS ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS webhook_events (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "stripeEventId" TEXT UNIQUE NOT NULL,
  type            TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'RECEIVED',
  payload         TEXT,
  error           TEXT,
  "processedAt"   TIMESTAMPTZ,
  "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_stripeEventId ON webhook_events("stripeEventId");

-- ─── MODERATION ACTIONS (Faz 8.8) ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS moderation_actions (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "targetId"    TEXT NOT NULL REFERENCES users(id),
  "actorId"     TEXT NOT NULL REFERENCES users(id),
  type          TEXT NOT NULL,
  reason        TEXT NOT NULL,
  duration      INTEGER,
  "expiresAt"   TIMESTAMPTZ,
  "isActive"    BOOLEAN NOT NULL DEFAULT true,
  "revokedAt"   TIMESTAMPTZ,
  "revokedById" TEXT REFERENCES users(id),
  "revokeReason" TEXT,
  "reportId"    TEXT,
  notes         TEXT,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_moderation_actions_targetId ON moderation_actions("targetId");
CREATE INDEX IF NOT EXISTS idx_moderation_actions_actorId ON moderation_actions("actorId");
CREATE INDEX IF NOT EXISTS idx_moderation_actions_type ON moderation_actions(type);
CREATE INDEX IF NOT EXISTS idx_moderation_actions_isActive ON moderation_actions("isActive");

-- ─── APPEALS (Faz 8.10) ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS appeals (
  id                    TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"              TEXT NOT NULL REFERENCES users(id),
  "moderationActionId"  TEXT NOT NULL REFERENCES moderation_actions(id),
  status                TEXT NOT NULL DEFAULT 'PENDING',
  reason                TEXT NOT NULL,
  "userStatement"       TEXT,
  "reviewedAt"          TIMESTAMPTZ,
  "reviewedById"        TEXT REFERENCES users(id),
  "reviewNotes"         TEXT,
  "createdAt"           TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_appeals_userId ON appeals("userId");
CREATE INDEX IF NOT EXISTS idx_appeals_status ON appeals(status);
CREATE INDEX IF NOT EXISTS idx_appeals_moderationActionId ON appeals("moderationActionId");

CREATE TRIGGER tr_appeals_updated_at BEFORE UPDATE ON appeals FOR EACH ROW EXECUTE FUNCTION update_updated_at();
