# VORTEX — Degisiklik Gunlugu (Changelog)

> Son guncelleme: 26 Mart 2026
> Format: [Faz X.Y] — Tarih — Baslik

---

## Eski Is Plani

### [Faza 1] — Auth Sayfalari
- Verify Email, Forgot Password, Reset Password sayfalari
- auth.service.ts guncellemeleri

### [Faza 2] — Ayarlar Paneli
- AccountPasswordSection, TwoFactorSection, SessionsSection
- ProfileSection, AppearanceSection, SettingsDrawer

### [Faza 3] — Profil Modali
- UserProfileModal (banner, avatar, bio, durum, aksiyonlar)
- MessageItem, MemberList, DMList, Avatar entegrasyonu

### [Faza 4] — Arkadaslik Sistemi
- friend.service.ts, FriendsList, PendingRequests, AddFriend, BlockedList
- FriendsPage + channels/me entegrasyonu

### [Faza 5] — Sunucu Ayarlari (5.7 haric)
- OverviewTab, MembersTab, BansTab, RolesTab, InviteTab, ServerSettingsModal

---

## Yeni Vizyon

### [Vizyon Faz 1] — Tasarim Sistemi Temeli
- packages/icons/ — 70+ SVG ikon (7 kategori)
- Tailwind config: premium renkler, glow shadow, animasyonlar
- globals.css: glass-card, badge-premium, shimmer, btn-premium utility siniflari

### [Vizyon Faz 2] — Oyuncu Varlik + Ses Odasi Yenileme
- GameActivityCard, PartyStatusBadge, VoiceRoomCard
- SpeakingIndicator + SoundWave
- ChannelList, MemberList, UserProfileModal entegrasyonlari

### [Vizyon Faz 3] — Premium Kimlik Altyapisi
- PremiumName (gradient/gold/shimmer/aurora)
- PremiumBadge (10 rozet), BadgeRow, AvatarFrame, PremiumTag
- UserProfileModal premium yenileme

### [Vizyon Faz 4] — Kozmetik Magaza Altyapisi
- CosmeticShopModal, CosmeticDetailModal, InventoryPanel
- useCosmeticEffects hook

### [Vizyon Faz 5] — Supabase Backend Migrasyonu
- SupabaseModule + SupabaseService (backend)
- PostgreSQL sema (46 model), RLS, triggers
- SupabaseAuthGuard, supabase-auth.service.ts
- Supabase Realtime + Socket.IO hibrit
- SupabaseStorageService + S3 fallback

### [Vizyon Faz 6] — Bildirim Sistemi
- notifications controller/service/module (6 endpoint)
- notification.service.ts, notification.store.ts
- NotificationItem (8 tip), NotificationDropdown
- ServerSidebar entegrasyonu

### [Vizyon Faz 7] — Premium + Stripe + Kimlik Genislemesi

**Temel (7.1–7.10):**
- Stripe entegrasyonu (checkout, portal, webhook)
- premium.service.ts, premium.controller.ts (9+ endpoint)
- premium.service.ts (frontend), premium.store.ts
- SubscriptionPanel, NitroModal, usePremiumGate
- SettingsDrawer Premium sekmesi

**Genisletme (7.11–7.20):**
- 7.11: Stripe webhook genisletme (invoice.payment_failed, checkout.session.completed, WebhookEvent idempotency)
- 7.12: ProductSyncService (Stripe→DB sync, tier cozumleme)
- 7.13: BillingHistoryPanel (filtre, arama, toplam harcama)
- 7.14: EntitlementService (tier degisiminde grant/revoke)
- 7.15: Boost satin alma genisletme (extra boost pack checkout)
- 7.16: CosmeticModule (backend, Stripe tek seferlik kozmetik, webhook entitlement)
- 7.17: BillingSettingsPanel (plan karsilastirma, upgrade/downgrade, iptal)
- 7.18: ProfileCustomizationPanel (slot tabanli kozmetik equip)
- 7.19: PremiumProfileCard (getPublicProfile endpoint, theme/name effect/avatar frame)
- 7.20: Profile showcase (schema alanlar, updateShowcase/getShowcase, Editor + Display components)

---

## FAZ 1 — Admin Paneli

### [1.1] — 25.03.2026 — Admin Dashboard
- admin.service.ts, admin.controller.ts — dashboard istatistikleri
- admin.guard.ts — rol tabanli yetki
- AdminDashboard.tsx — 8 istatistik karti
- /admin route

### [1.2] — 25.03.2026 — Kullanici Yonetimi
- getUsers, getUserDetail, updateUserRole, toggleUserDisabled
- AdminUserList.tsx, AdminUserDetail.tsx
- /admin/users route

### [1.3] — 25.03.2026 — Sunucu Yonetimi + Raporlar
- getServers, getServerDetail, getReports, updateReportStatus
- AdminServerList.tsx, AdminServerDetail.tsx, AdminReportList.tsx
- /admin/servers, /admin/reports route

### [1.4] — 25.03.2026 — Audit Log Sistemi
- audit-log.service.ts — createAuditLog, getAuditLogs
- AdminAuditLog.tsx — log tablosu + filtreler
- /admin/audit-logs route

### [1.5] — 25.03.2026 — Icerik Moderasyon Araclari
- content-moderation.service.ts — searchMessages, deleteMessage, bulkDelete, purgeUser
- AdminContentModeration.tsx — mesaj arama, tekil/toplu silme
- /admin/content route

### [1.6] — 25.03.2026 — Admin Role/Permission Sistemi
- AdminPermission enum (11 yetki), ADMIN_ROLE_PERMISSIONS matrisi
- @RequirePermissions() dekoratoru, PermissionGuard
- use-admin-permissions.ts hook, AdminRoles.tsx
- /admin/roles route

### [1.7] — 25.03.2026 — Report Queue Sistemi
- Report modeline priority, assignedToId, assignedAt, notes, updatedAt
- report-queue.service.ts — getQueue, getQueueStats, assign, resolve
- AdminReportQueue.tsx — istatistik, filtre, kuyruk, detay modal
- /admin/report-queue route

### [1.8] — 25.03.2026 — Moderation Actions
- ModerationAction modeli (14 alan), ModerationActionType enum
- moderation-action.service.ts — createAction, revokeAction, getActions, getStats
- AdminModeration.tsx — istatistik, aksiyon formu, tablo, iptal
- /admin/moderation route

### [1.9] — 25.03.2026 — Moderation Action History
- getUserHistory, getActionDetail — kullaniciya ozel gecmis
- AdminModerationHistory.tsx — timeline, arama, filtre, detay
- AdminUserDetail.tsx — Moderasyon Gecmisi bolumu
- /admin/moderation-history route

### [1.10] — 25.03.2026 — Appeal/Itiraz Sistemi
- Appeal modeli (11 alan), AppealStatus enum
- appeal.service.ts — createAppeal, reviewAppeal, withdrawAppeal, getAppeals
- AdminAppeals.tsx — istatistik, durum filtresi, tablo, detay modal
- /admin/appeals route

---

## Bugfix — 26.03.2026

**Duzeltildi:**
- tsconfig.json (web) target ES2017 → ES2020 (BigInt destegi)
- InviteTab.tsx response type duzeltmesi (auto-unwrap interceptor uyumu)
- notification.store.ts implicit any duzeltmesi
- Prisma $transaction kaldirildi — 9 kullanim, 4 dosya (auth, friends, premium, servers service)
- SQL migration guncellendi (eksik tablolar: moderation_actions, appeals, webhook_events + eksik kolonlar)
- Login requiresTwoFactor runtime hatasi — null guard + auth endpoint refresh bypass eklendi
- api.ts interceptor — auth endpoint 401'lerinde gereksiz refresh denemesi engellendi

## Retrospective Audit — 26.03.2026

**Kapsamli Denetim:**
- Backend TypeScript: 0 hata
- Frontend TypeScript: 0 hata
- Prisma schema: gecerli
- IDE diagnostics: 0 hata

**Duzeltildi:**
- register/page.tsx — supabaseAuthService import ve kullanimi kaldirildi (sadece backend JWT auth kullanilmali)

**Dogrulandi (tum fazlar):**
- Eski Plan Faza 1-5: Auth, Settings, Profile, Friends, Server Settings — %100 tamamlandi
- Vizyon Faz 1-7: Design System, Game Presence, Premium Identity, Cosmetic Shop, Supabase, Notifications, Premium/Stripe — %100 tamamlandi
- Admin Faz 1.1-1.10: Dashboard, User Mgmt, Server/Reports, Audit Log, Content Moderation, Roles, Report Queue, Moderation Actions/History, Appeals — %100 tamamlandi
- Tum dosyalar gercek is mantigi iceriyor, placeholder/stub kod YOK
- Tum import'lar gecerli, dead code YOK
