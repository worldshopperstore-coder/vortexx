# VORTEX — Değişiklik Günlüğü (Changelog)

> Bu dosya, Vortex projesinde tamamlanan tüm fazların ve önemli değişikliklerin kaydını tutar.  
> Her faz tamamlandığında buraya eklenir. Format: `[Faz X.Y] — Tarih — Başlık`

---

## Format Şablonu

```
### [Faz X.Y] — GG.AA.YYYY — Başlık

**Eklendi:**
- Yeni dosya/özellik

**Güncellendi:**
- Mevcut dosyada yapılan değişiklik

**Düzenlendi:**
- Hata düzeltmesi

**Notlar:**
- Dikkat edilmesi gereken bilgi
```

---

## Eski İş Planı

### [Faza 1] — Auth Sayfaları ✅

**Eklendi:**
- Verify Email sayfası
- Forgot Password sayfası
- Reset Password sayfası

**Güncellendi:**
- auth.service.ts — yeni endpoint'ler eklendi

---

### [Faza 2] — Ayarlar Paneli ✅

**Eklendi:**
- `AccountPasswordSection.tsx` — şifre değiştirme formu
- `TwoFactorSection.tsx` — QR kod, onay, yedek kodlar
- `SessionsSection.tsx` — oturum listesi + iptal
- `ProfileSection.tsx` — avatar/banner/bio yükleme
- `AppearanceSection.tsx` — font boyutu, mesaj modu, accent renk
- `SettingsDrawer.tsx` — sekmeli ayarlar paneli

---

### [Faza 3] — Profil Modalı ✅

**Eklendi:**
- `UserProfileModal.tsx` — banner, avatar, bio, durum, aksiyon butonları

**Güncellendi:**
- MessageItem, MemberList, DMList, Avatar — profil modal entegrasyonu

---

### [Faza 4] — Arkadaşlık Sistemi ✅

**Eklendi:**
- `friend.service.ts` — CRUD API istemcisi
- `FriendsList.tsx`, `PendingRequests.tsx`, `AddFriend.tsx`, `BlockedList.tsx`
- `FriendsPage.tsx` — sekmeli arkadaşlık sayfası

**Güncellendi:**
- channels/me route — FriendsPage entegrasyonu

---

### [Faza 5] — Sunucu Ayarları ✅ (5.7 hariç)

**Eklendi:**
- `OverviewTab.tsx` — sunucu adı/açıklama/ikon düzenleme, silme
- `MembersTab.tsx` — üye listesi, kick, ban
- `BansTab.tsx` — yasaklı listesi, unban
- `RolesTab.tsx` — CRUD, renk seçici
- `InviteTab.tsx` — davet oluştur, link kopyala
- `ServerSettingsModal.tsx` — 5 sekmeli modal

**Notlar:**
- 5.7 Audit Log sekmesi ertelendi → Faz 8.4 audit log backend'ini bekliyor

---

## Yeni Vizyon — Premium Gaming Platform Dönüşümü

### [Faz 1] — Tasarım Sistemi Temeli ✅

**Eklendi:**
- `packages/icons/` — 70+ SVG ikon (7 kategori: nav, social, voice, status, premium, action, marka)
- `packages/icons/src/types.ts` — IconProps interface
- Tailwind config: premium renk paletleri (gold, silver, diamond, aurora)
- Tailwind config: glow shadow'lar, animasyonlar, z-index sistemi
- `globals.css`: glass-card, badge-premium, shimmer, btn-premium, premium utility sınıfları

**Güncellendi:**
- `apps/web/package.json` — `@vortex/icons` workspace bağımlılığı eklendi

---

### [Faz 2] — Oyuncu Varlık Sistemi + Ses Odası Görsel Yenileme ✅

**Eklendi:**
- `packages/types` — GameActivityType, PartyStatus, IGameActivity, VoiceRoomTheme, IVoiceParticipant enumları ve arayüzleri
- `activity.store.ts` — Zustand store (oyun aktivitesi durumu)
- `GameActivityCard.tsx` — compact + full mod, oyundaki süre gösterimi
- `PartyStatusBadge.tsx` — Duo Arıyor, Parti Arıyor, Maçta durumları
- `VoiceRoomCard.tsx` — temalı ses odası kartları (chill/duo/ranked/party/music)
- `SpeakingIndicator.tsx` + SoundWave — konuşma animasyonu

**Güncellendi:**
- `ChannelList.tsx` — VoiceRoomCard entegrasyonu
- `MemberList.tsx` — GameActivityCard + PartyStatusBadge entegrasyonu
- `UserProfileModal.tsx` — aktivite + parti durumu gösterimi

---

### [Faz 3] — Premium Kimlik Altyapısı ✅

**Eklendi:**
- `PremiumName.tsx` — gradient / gold / shimmer / aurora efektleri
- `PremiumBadge.tsx` — 10 rozet tipi (plus, ultra, early_supporter, bug_hunter, vb.)
- `BadgeRow` — kullanıcı verilerinden otomatik rozet çözümleme
- `AvatarFrame.tsx` — glow, gold-ring, aurora-ring, diamond-ring, fire çerçeveleri
- `PremiumTag.tsx` — default, gradient, gold, holographic tag stilleri

**Güncellendi:**
- `MessageItem.tsx` — PremiumName entegrasyonu
- `MemberList.tsx` — PremiumName entegrasyonu
- `UserProfileModal.tsx` — glass card, shimmer banner, AvatarFrame, PremiumName, BadgeRow

---

### [Faz 4] — Kozmetik Mağaza Altyapısı ✅

**Eklendi:**
- `packages/types` — CosmeticType, CosmeticRarity, ICosmeticItem, IUserEntitlement, IActiveCosmetics
- `CosmeticShopModal.tsx` — arama, 7 kategori tab, grid layout, loading skeleton
- `CosmeticDetailModal.tsx` — önizleme, rarity glow, satın alma akışı
- `InventoryPanel.tsx` — tipe göre gruplu, aktif/pasif toggle, Mağaza/Envanterim tab geçişi
- `useCosmeticEffects.ts` — kozmetik render hook

**Güncellendi:**
- `UserProfileModal.tsx` — kozmetik efekt entegrasyonu (AvatarFrame/PremiumName override)

---

### [Faz 5] — Supabase Backend Migrasyonu ✅

**Eklendi:**
- `apps/api/src/modules/supabase/supabase.module.ts` — global Supabase provider
- `apps/api/src/modules/supabase/supabase.service.ts` — client + admin + verifyToken
- `apps/api/src/common/guards/supabase-auth.guard.ts` — Supabase JWT guard
- `apps/web/src/lib/supabase.ts` — Supabase client
- `apps/web/src/lib/supabase-realtime.ts` — Realtime subscribe/unsubscribe yöneticisi
- `apps/web/src/hooks/use-realtime.ts` — Supabase Realtime hook'ları
- `apps/web/src/services/supabase-auth.service.ts` — Supabase Auth wrapper
- `apps/api/src/modules/storage/supabase-storage.service.ts` — Supabase Storage
- `supabase/migrations/20260325_init.sql` — 30+ tablo, indexler, RLS, triggers (~400 satır)
- `apps/api/prisma/schema.prisma` — provider `postgresql`, 46 model

**Güncellendi:**
- `apps/api/src/config/env.config.ts` — supabase bloku eklendi
- `apps/api/src/app.module.ts` — SupabaseModule import
- `apps/api/src/modules/auth/` — Supabase auth sync endpoint
- `apps/web/src/stores/auth.store.ts` — Supabase session hydrate, logout
- `apps/web/src/services/api.ts` — Supabase token öncelikli interceptor
- `apps/web/src/services/socket.service.ts` — Supabase token ile bağlantı
- `apps/api/src/modules/realtime/realtime.gateway.ts` — Supabase token doğrulama fallback
- `apps/api/src/modules/storage/storage.module.ts` — S3 + SupabaseStorage dual export

---

### [Faz 6] — Bildirim Sistemi ✅

**Eklendi:**
- `apps/api/src/modules/notifications/notifications.controller.ts` — 6 REST endpoint
- `apps/api/src/modules/notifications/notifications.service.ts` — bildirim CRUD + deleteNotification + clearAll
- `apps/api/src/modules/notifications/notifications.module.ts` — modül kayıt
- `apps/web/src/services/notification.service.ts` — API istemcisi
- `apps/web/src/stores/notification.store.ts` — Zustand store
- `apps/web/src/features/notifications/NotificationItem.tsx` — 8 tip ikonu, zaman damgası, aksiyonlar
- `apps/web/src/features/notifications/NotificationDropdown.tsx` — animasyonlu panel, bell badge, Socket.IO realtime

**Güncellendi:**
- `apps/web/src/components/layout/ServerSidebar.tsx` — NotificationDropdown entegrasyonu

---

### [Faz 7] — Premium Abonelik + Stripe + Premium Kimlik Genişlemesi ✅

#### [Faz 7.1] — Prisma Şema Düzeltmesi

**Güncellendi:**
- `schema.prisma` — User modeline `stripeCustomerId String?` eklendi

---

#### [Faz 7.2] — Backend Premium Service Düzeltme

**Güncellendi:**
- `premium.service.ts` — `@ts-nocheck` kaldırıldı, enum import'lar string literal'lere çevrildi
- subscription → subscriptions (çoğul), availableBoosts → hesaplama, expiresAt → endsAt
- boostTier → boostLevel, stripeSubscriptionId → stripeId, stripePriceId → Price lookup
- Webhook handler: findFirst + create/update pattern, Invoice FK düzeltmesi

---

#### [Faz 7.3] — Env Config

**Notlar:**
- Stripe config bloğu zaten mevcut (secretKey, webhookSecret, 4 priceId)

---

#### [Faz 7.4] — Frontend Premium Service

**Eklendi:**
- `apps/web/src/services/premium.service.ts` — getSubscription, createCheckout, createPortal, getBoosts, boostServer, unboostServer

---

#### [Faz 7.5] — Frontend Premium Store

**Eklendi:**
- `apps/web/src/stores/premium.store.ts` — Zustand store (subscription, boostInventory, fetchSubscription, fetchBoosts)

---

#### [Faz 7.6] — Subscription Panel

**Eklendi:**
- `apps/web/src/features/premium/SubscriptionPanel.tsx` — plan detay, boost envanter, fatura geçmişi, Stripe Portal yönlendirme

---

#### [Faz 7.7] — NitroModal Düzeltme

**Güncellendi:**
- `NitroModal.tsx` — `api.post` → `premiumService.createCheckout(priceId)`, tier+billingPeriod → priceId lookup (NEXT_PUBLIC env)

---

#### [Faz 7.8] — Premium Gate Hook

**Eklendi:**
- `apps/web/src/hooks/usePremiumGate.ts` — hasFeature, requireFeature, isPremium/isPlus/isUltra

---

#### [Faz 7.9] — Settings Premium Sekmesi

**Güncellendi:**
- `SettingsDrawer.tsx` — Crown ikon + "Premium" sekmesi + SubscriptionPanel entegrasyonu

---

#### [Faz 7.10] — Tip Hata Kontrolü

**Notlar:**
- 0 TypeScript hatası doğrulandı

---

#### [Faz 7.11] — Stripe Webhook Genişletme

**Eklendi:**
- `schema.prisma` — WebhookEvent modeli (stripeEventId unique, type, status, payload, error, processedAt)

**Güncellendi:**
- `premium.service.ts` — idempotent webhook işleme (WebhookEvent upsert), `invoice.payment_failed` handler (PAST_DUE + unpaid invoice), `checkout.session.completed` handler (boost_pack + cosmetic_purchase metadata), retry mekanizması, getBillingHistory, getWebhookEvents, retryWebhookEvent

---

#### [Faz 7.12] — Product/Price Sync

**Eklendi:**
- `apps/api/src/modules/premium/product-sync.service.ts` — Stripe→DB ürün/fiyat senkronizasyonu, tier çözümleme (metadata/name), getProducts

**Güncellendi:**
- `premium.module.ts` — ProductSyncService kayıt
- `premium.controller.ts` — GET /products, POST /products/sync endpoint'leri

---

#### [Faz 7.13] — Billing History Sayfası

**Eklendi:**
- `apps/web/src/features/premium/BillingHistoryPanel.tsx` — fatura listesi, filtre (all/paid/unpaid), arama, özet istatistik (toplam fatura, toplam harcama, ödenmemiş), PDF link

**Güncellendi:**
- `apps/web/src/services/premium.service.ts` — getBillingHistory() metodu eklendi

---

#### [Faz 7.14] — Entitlement Sync Sistemi

**Eklendi:**
- `apps/api/src/modules/premium/entitlement.service.ts` — TIER_ENTITLEMENTS haritası, syncEntitlements (tier değişiminde grant/revoke), grantEntitlement, revokeEntitlement, hasEntitlement, cleanExpiredEntitlements

**Güncellendi:**
- `premium.service.ts` — EntitlementService enjeksiyonu (@Inject(forwardRef)), handleSubscriptionChange→syncEntitlements, handleSubscriptionDeleted→syncEntitlements('NONE')
- `premium.module.ts` — EntitlementService kayıt
- `premium.controller.ts` — GET /entitlements, GET /entitlements/check/:key endpoint'leri

---

#### [Faz 7.15] — Boost Satın Alma Genişletme

**Güncellendi:**
- `premium.service.ts` — purchaseExtraBoosts (Stripe checkout mode=payment, boost pack), getUserBoosts, getServerBoosts, checkout.session.completed webhook boost_pack handling
- `premium.controller.ts` — GET /boosts/active, GET /servers/:serverId/boosts, POST /boosts/purchase endpoint'leri

---

#### [Faz 7.16] — One-Time Cosmetic Purchase

**Eklendi:**
- `apps/api/src/modules/cosmetics/cosmetic.service.ts` — getCatalog, getMyEntitlements, getActiveCosmetics, setActiveCosmetic (entitlement doğrulama), purchaseCosmetic (Stripe checkout), handleCosmeticPurchaseCompleted
- `apps/api/src/modules/cosmetics/cosmetic.controller.ts` — 5 endpoint (catalog, my-entitlements, active, active PATCH, :cosmeticId/purchase)
- `apps/api/src/modules/cosmetics/cosmetic.module.ts` — PremiumModule import

**Güncellendi:**
- `schema.prisma` — CosmeticItem modeline `price Int @default(0)`, `availableUntil DateTime?` eklendi
- `premium.service.ts` — checkout.session.completed webhook cosmetic_purchase handling
- `app.module.ts` — CosmeticModule import ve kayıt

---

#### [Faz 7.17] — Billing Settings Genişletme

**Eklendi:**
- `apps/web/src/features/premium/BillingSettingsPanel.tsx` — plan karşılaştırma grid (Plus vs Ultra), upgrade/downgrade butonları, Stripe Portal yönlendirme, iptal onay dialog

---

#### [Faz 7.18] — Premium Profile Customization

**Eklendi:**
- `apps/web/src/features/premium/ProfileCustomizationPanel.tsx` — slot tabları (avatarFrame, nameEffect, tagStyle, profileTheme, banner), mevcut equip gösterimi, sahip olunan öğeler grid, equip/unequip, requireFeature gating

---

#### [Faz 7.19] — Public Profile + Premium Profile Card

**Eklendi:**
- `apps/web/src/features/premium/PremiumProfileCard.tsx` — tema sınıfları (midnight/sunset/aurora/galaxy), isim efekt sınıfları (glow/rainbow/fire/frost), avatar frame overlay, tier badge, premium since

**Güncellendi:**
- `apps/api/src/modules/users/users.service.ts` — getPublicProfile (profil kozmetikleri + aktif entitlement'lar)
- `apps/api/src/modules/users/users.controller.ts` — GET /:id/profile endpoint

**Güncellendi:**
- `apps/web/src/services/premium.service.ts` — getProducts() metodu eklendi

---

#### [Faz 7.20] — Profile Showcase

**Eklendi:**
- `apps/web/src/features/premium/ProfileShowcaseEditor.tsx` — sekmeli editör (badges/games/links/cosmetics), link editörü (platform seçici: twitter/github/youtube/twitch/steam/spotify/website), API'ye kaydet
- `apps/web/src/features/premium/ProfileShowcaseDisplay.tsx` — salt okunur showcase (badges, öne çıkan oyunlar, sosyal linkler + platform ikonları, kozmetikler)

**Güncellendi:**
- `schema.prisma` — Profile modeline showcase alanları eklendi (showcaseBadges, showcaseGames, showcaseLinks, showcaseCosmetics — String @default("[]"))
- `apps/api/src/modules/users/users.service.ts` — updateShowcase (JSON parse/stringify, max limit: badges 6, games 4, links 5, cosmetics 6), getShowcase
- `apps/api/src/modules/users/users.controller.ts` — GET /@me/showcase, PATCH /@me/showcase endpoint'leri

---

## Sonraki

> **Faz 8** — Admin Panel + Moderasyon + Verification Sistemi  
> Detaylar için `NEXT_TASK.md` dosyasına bakınız.

---

## Faz 8 — Admin Panel + Moderasyon + Verification Sistemi

### [Faz 8.1] — Admin Dashboard

**Eklendi:**
- `apps/api/src/modules/admin/admin.service.ts` — dashboard istatistikleri (kullanıcı, sunucu, premium, rapor, mesaj, kanal), son raporlar, son kullanıcılar
- `apps/api/src/modules/admin/admin.controller.ts` — GET /admin/dashboard, GET /admin/reports/recent, GET /admin/users/recent
- `apps/api/src/common/guards/admin.guard.ts` — Rol tabanlı yetki kontrolü (ADMIN her yere erişir, MODERATOR/SUPPORT filtrelenir)
- `apps/web/src/services/admin.service.ts` — Admin API istemcisi
- `apps/web/src/features/admin/AdminDashboard.tsx` — 8 istatistik kartı, son raporlar, son kullanıcılar
- `apps/web/src/app/(app)/admin/page.tsx` — Admin route
- `packages/types/src/index.ts` — AdminRole enum (USER, ADMIN, MODERATOR, SUPPORT)

**Güncellendi:**
- `apps/api/prisma/schema.prisma` — User modeline `role` alanı eklendi (@default "USER")
- `apps/api/src/modules/admin/admin.module.ts` — Controller + Service kayıt
- `apps/api/src/common/guards/supabase-auth.guard.ts` — `role` alanı select ve request.user'a eklendi

### [Faz 8.2] — Kullanıcı Yönetimi

**Eklendi:**
- `apps/web/src/features/admin/AdminUserList.tsx` — sayfalı kullanıcı tablosu (arama, rol/premium/durum filtresi, pagination)
- `apps/web/src/features/admin/AdminUserDetail.tsx` — kullanıcı detay paneli (profil, istatistikler, abonelik, rol değiştirme, devre dışı bırakma)
- `apps/web/src/app/(app)/admin/users/page.tsx` — Admin kullanıcı yönetimi route

**Güncellendi:**
- `apps/api/src/modules/admin/admin.service.ts` — getUsers (sayfalı, arama, filtre), getUserDetail, updateUserRole, toggleUserDisabled
- `apps/api/src/modules/admin/admin.controller.ts` — GET /admin/users, GET /admin/users/:id, PATCH /admin/users/:id/role, PATCH /admin/users/:id/disable
- `apps/web/src/services/admin.service.ts` — getUsers, getUserDetail, updateUserRole, toggleUserDisabled API metodları
- `apps/web/src/features/admin/AdminDashboard.tsx` — Kullanıcı Yönetimi navigasyon linki eklendi

### [Faz 8.3] — Sunucu Yönetimi + Raporlar

**Eklendi:**
- `apps/web/src/features/admin/AdminServerList.tsx` — sayfalı sunucu tablosu (arama, sıralama: üye/boost/tarih, pagination)
- `apps/web/src/features/admin/AdminServerDetail.tsx` — sunucu detay paneli (istatistikler, sahip bilgisi, boost, keşif durumu, rapor sayısı)
- `apps/web/src/features/admin/AdminReportList.tsx` — rapor kuyruğu (durum/hedef tipi filtresi, genişletilebilir detay, İncele/Çöz/Reddet/Yeniden Aç aksiyonları)
- `apps/web/src/app/(app)/admin/servers/page.tsx` — Admin sunucu yönetimi route
- `apps/web/src/app/(app)/admin/reports/page.tsx` — Admin rapor yönetimi route

**Güncellendi:**
- `apps/api/src/modules/admin/admin.service.ts` — getServers (sayfalı, arama, sıralama), getServerDetail, getReports (sayfalı, filtre), updateReportStatus
- `apps/api/src/modules/admin/admin.controller.ts` — GET /admin/servers, GET /admin/servers/:id, GET /admin/reports, PATCH /admin/reports/:id
- `apps/web/src/services/admin.service.ts` — getServers, getServerDetail, getReports, updateReportStatus API metodları
- `apps/web/src/features/admin/AdminDashboard.tsx` — Sunucular ve Raporlar navigasyon linkleri eklendi

### [Faz 8.4] — Audit Log Sistemi

**Eklendi:**
- `apps/api/src/modules/admin/audit-log.service.ts` — createAuditLog (JSON changes), getAuditLogs (sayfalı, filtre: sunucu/aktör/aksiyon tipi)
- `apps/api/src/modules/admin/audit-log.controller.ts` — GET /admin/audit-logs (sayfalı, filtre)
- `apps/web/src/features/admin/AdminAuditLog.tsx` — audit log tablosu (aksiyon filtresi, genişletilebilir detay, aksiyon ikonları, zaman gösterimi)
- `apps/web/src/app/(app)/admin/audit-logs/page.tsx` — Audit Log route sayfası

**Güncellendi:**
- `apps/api/src/modules/admin/admin.module.ts` — AuditLogController ve AuditLogService entegrasyonu
- `apps/web/src/services/admin.service.ts` — getAuditLogs API metodu
- `apps/web/src/features/admin/AdminDashboard.tsx` — Audit Log navigasyon linki eklendi

### [Faz 8.5] — İçerik Moderasyon Araçları

**Eklendi:**
- `apps/api/src/modules/admin/content-moderation.service.ts` — searchMessages (sayfalı, filtre: yazar/kanal/sunucu/içerik/ek), deleteMessage (audit log), bulkDeleteMessages (max 100, audit log), purgeUserMessages (kullanıcı mesaj temizleme)
- `apps/api/src/modules/admin/content-moderation.controller.ts` — GET /admin/content/messages, DELETE /admin/content/messages/:id, POST bulk-delete, POST purge-user
- `apps/web/src/features/admin/AdminContentModeration.tsx` — mesaj arama tablosu (içerik/kullanıcı ID filtre), checkbox ile çoklu seçim, tekil/toplu silme, ek dosya/pin göstergesi
- `apps/web/src/app/(app)/admin/content/page.tsx` — İçerik moderasyon route sayfası

**Güncellendi:**
- `apps/api/src/modules/admin/admin.module.ts` — ContentModerationController ve ContentModerationService entegrasyonu
- `apps/web/src/services/admin.service.ts` — searchMessages, deleteMessage, bulkDeleteMessages, purgeUserMessages API metodları
- `apps/web/src/features/admin/AdminDashboard.tsx` — İçerik navigasyon linki eklendi

### [Faz 8.6] — Admin Role/Permission Sistemi

**Eklendi:**
- `packages/types/src/index.ts` — AdminPermission enum (11 yetki), ADMIN_ROLE_PERMISSIONS matris haritası, AdminRole'a FINANCE/CONTENT_REVIEWER/TRUST_SAFETY eklendi
- `apps/api/src/common/decorators/permissions.decorator.ts` — @RequirePermissions() dekoratörü
- `apps/api/src/common/guards/permission.guard.ts` — PermissionGuard (rol→yetki kontrolü)
- `apps/web/src/hooks/use-admin-permissions.ts` — useAdminPermissions hook (hasPermission, hasAny, hasAll)
- `apps/web/src/features/admin/AdminRoles.tsx` — Rol kartları, Permission Matrix tablosu, rol detay paneli
- `apps/web/src/app/(app)/admin/roles/page.tsx` — Roller route sayfası

**Güncellendi:**
- `apps/api/src/modules/admin/admin.controller.ts` — PermissionGuard + @RequirePermissions tüm endpoint'lere uygulandı, yeni roller Roles listesine eklendi
- `apps/api/src/modules/admin/audit-log.controller.ts` — PermissionGuard + VIEW_AUDIT_LOGS permission eklendi
- `apps/api/src/modules/admin/content-moderation.controller.ts` — PermissionGuard + MODERATE_CONTENT permission eklendi
- `apps/api/src/modules/admin/admin.service.ts` — validRoles dizisi 7 rolle güncellendi
- `apps/web/src/features/admin/AdminDashboard.tsx` — Roller navigasyon linki eklendi
