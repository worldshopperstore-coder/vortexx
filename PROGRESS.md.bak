# 🎮 VORTEX — Proje İlerleme Takibi

> **Son Güncelleme:** 25 Mart 2026
> **Durum:** Faz 7 tamamlandı (temel + genişletme). Faz 8'e geçilecek.

---

## 📌 Projenin Tanımı

Vortex, oyuncular ve topluluklar için premium gaming sosyal ses platformu.
Discord klonu DEĞİL — animasyonlu kimlik sistemi, oyun varlığı, görsel ses odaları ve premium kozmetik altyapısıyla farklanıyor.

**Discord'dan ayıran temel farklar:**
- Verified users / verified servers / official / creator ayrımı
- Zengin profil kartı (aktif oyun, müzik, level/xp, sosyal linkler)
- Premium kozmetik kimlik sistemi (ayrı doğrulama + ayrı premium)
- Trust-driven discovery (güven odaklı keşif)
- Public profile & paylaşılabilir profil altyapısı
- Level/XP progression sistemi

**Kritik Ürün Kuralı:**
- `verification` = güven ve doğrulama (admin onaylı, satılmaz)
- `premium` = kozmetik, kişiselleştirme, ekstra özellikler (satılır)
- Bu iki kavram asla karışmamalı.

---

## 🛠️ Teknik Altyapı

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| State | Zustand + persist, @tanstack/react-query |
| Backend (MEVCUT) | NestJS 10, PostgreSQL (Supabase), Prisma, Supabase Auth |
| Backend (PLANLI) | Supabase Realtime tam geçiş |
| Monorepo | pnpm + turbo |
| Paketler | `packages/types`, `packages/utils`, `packages/icons` |

---

## ✅ ÖNCEKİ ÇALIŞMALAR (Eski İş Planı)

### Faza 1 — Auth Sayfaları ✅
- [x] 1.1 Verify Email sayfası
- [x] 1.2 Forgot Password sayfası
- [x] 1.3 Reset Password sayfası
- [x] 1.4 Auth servis güncellemeleri

### Faza 2 — Ayarlar Paneli ✅
- [x] 2.1 AccountPasswordSection (şifre değiştirme)
- [x] 2.2 TwoFactorSection (QR + onay + yedek kodlar)
- [x] 2.3 SessionsSection (oturum listesi + iptal)
- [x] 2.4 ProfileSection (avatar/banner/bio yükleme)
- [x] 2.5 AppearanceSection (font boyutu, mesaj modu, accent renk)
- [x] 2.6 SettingsDrawer (sekmeli yapı)

### Faza 3 — Profil Modalı ✅
- [x] 3.1 UserProfileModal (banner, avatar, bio, durum, aksiyon butonları)
- [x] 3.2 Profil modal entegrasyonları (MessageItem, MemberList, DMList, Avatar)

### Faza 4 — Arkadaşlık Sistemi ✅
- [x] 4.1 friend.service.ts (CRUD)
- [x] 4.2 FriendsList bileşeni
- [x] 4.3 PendingRequests bileşeni
- [x] 4.4 AddFriend bileşeni
- [x] 4.5 BlockedList bileşeni
- [x] 4.6 FriendsPage + channels/me entegrasyonu

### Faza 5 — Sunucu Ayarları ✅ (5.7 hariç)
- [x] 5.1 OverviewTab (sunucu adı/açıklama/ikon düzenleme, silme)
- [x] 5.2 MembersTab (liste, kick, ban)
- [x] 5.3 BansTab (liste, unban)
- [x] 5.4 RolesTab (CRUD, renk seçici)
- [x] 5.5 InviteTab (davet oluştur, link kopyala)
- [x] 5.6 ServerSettingsModal (5 sekmeli modal)
- [ ] 5.7 Audit Log sekmesi (backend 8.4'te tamamlandı)

### Faza 6 — Bildirimler ❌
- [ ] 6.1 Bildirim servisi
- [ ] 6.2 Bildirim dropdown bileşeni
- [ ] 6.3 Bildirim ayarları

### Faza 7 — Premium / Faturalandırma ❌
- [ ] 7.1 Premium planlar sayfası
- [ ] 7.2 Ödeme entegrasyonu
- [ ] 7.3 Abonelik yönetimi

### Faza 8 — Admin Paneli ❌
- [ ] 8.1 Kullanıcı yönetimi
- [ ] 8.2 Sunucu yönetimi
- [ ] 8.3 Raporlama
- [ ] 8.4 İstatistikler

### Faza 9 — Keşif + PWA ❌
- [ ] 9.1 Sunucu keşif sayfası
- [ ] 9.2 Arama ve filtreleme
- [ ] 9.3 PWA desteği

---

## 🎨 YENİ VİZYON — Premium Gaming Platform Dönüşümü

### Faz 1 — Tasarım Sistemi Temeli ✅
> SVG ikon sistemi, premium design token'lar, CSS utility sınıfları

- [x] 1.1 `packages/icons` paketi oluşturuldu (70+ SVG ikon, 7 kategori)
  - VortexLogo, VortexMark (marka)
  - nav.tsx (15 navigasyon ikonu)
  - social.tsx (12 sosyal ikon)
  - voice.tsx (11 ses/medya ikonu)
  - status.tsx (5 durum ikonu + StatusDot)
  - premium.tsx (10 premium/monetizasyon ikonu)
  - action.tsx (17 aksiyon ikonu)
- [x] 1.2 Tailwind config — premium renkler (gold/silver/diamond/aurora)
- [x] 1.3 Tailwind config — glow shadow'lar, animasyonlar, z-index sistemi
- [x] 1.4 globals.css — premium utility sınıfları (glass-card, badge-premium, shimmer, btn-premium, vb.)
- [x] 1.5 `@vortex/icons` workspace bağımlılığı eklendi
- [x] 1.6 Tüm type hataları giderildi

### Faz 2 — Oyuncu Varlık Sistemi + Ses Odası Görsel Yenileme ✅
> Oyun aktivitesi, parti durumu, temalı ses odaları, konuşmacı vurgulama

- [x] 2.1 Oyun aktivite tip tanımları (GameActivityType, PartyStatus, IGameActivity, VoiceRoomTheme, IVoiceParticipant)
- [x] 2.2 Activity store (useActivityStore — Zustand)
- [x] 2.3 GameActivityCard bileşeni (compact + full mod)
- [x] 2.4 PartyStatusBadge bileşeni (Duo Arıyor, Parti Arıyor, Maçta vb.)
- [x] 2.5 VoiceRoomCard — temalı ses odası kartları (chill/duo/ranked/party/music)
- [x] 2.6 SpeakingIndicator + SoundWave bileşenleri
- [x] 2.7 ChannelList ses kanalı görsel yenileme (VoiceRoomCard entegrasyonu)
- [x] 2.8 MemberList'e GameActivityCard + PartyStatusBadge entegrasyonu
- [x] 2.9 UserProfileModal'a aktivite + parti durumu entegrasyonu

### Faz 3 — Premium Kimlik Altyapısı ✅
> Animasyonlu isimler, rozet sistemi, avatar çerçeveleri, premium profil efektleri, tag sistemi

- [x] 3.1 PremiumName bileşeni (gradient / gold / shimmer / aurora efektleri)
- [x] 3.2 MessageItem + MemberList'e PremiumName entegrasyonu
- [x] 3.3 PremiumBadge sistemi (10 rozet tipi: plus, ultra, early_supporter, bug_hunter, vb.)
- [x] 3.4 BadgeRow bileşeni (kullanıcı verilerinden otomatik rozet çözümleme)
- [x] 3.5 AvatarFrame bileşeni (glow, gold-ring, aurora-ring, diamond-ring, fire)
- [x] 3.6 UserProfileModal premium yenileme (glass card, shimmer banner, AvatarFrame, PremiumName, BadgeRow)
- [x] 3.7 PremiumTag bileşeni (default, gradient, gold, holographic tag stilleri)

### Faz 4 — Kozmetik Mağaza Altyapısı ✅
- [x] 4.1 Mağaza veri modelleri ve tipleri (CosmeticType, CosmeticRarity, ICosmeticItem, IUserEntitlement, IActiveCosmetics)
- [x] 4.2 Mağaza sayfası UI (CosmeticShopModal — arama, 7 kategori tab, grid layout, loading skeleton)
- [x] 4.3 Ürün detay modalı (CosmeticDetailModal — önizleme, rarity glow, satın alma akışı)
- [x] 4.4 Envanter sistemi (InventoryPanel — tipe göre gruplu, aktif/pasif toggle, Mağaza/Envanterim tab geçişi)
- [x] 4.5 Kozmetik uygulama sistemi (useCosmeticEffects hook, UserProfileModal entegrasyonu, AvatarFrame/PremiumName override)

### Faz 5 — Supabase Backend Migrasyonu ✅
- [x] 5.1 Supabase proje kurulumu ve env yapılandırması
  - `@supabase/supabase-js` hem `apps/web` hem `apps/api`'ye kuruldu
  - Frontend: `lib/supabase.ts` client, `.env.local` Supabase URL + Anon Key
  - Backend: `SupabaseModule` (global), `SupabaseService` (client + admin + verifyToken)
  - `env.config.ts`'ye supabase blok eklendi, `app.module.ts`'ye SupabaseModule import
- [x] 5.2 PostgreSQL şema tasarımı (Supabase migrations)
  - `schema.prisma` → provider `postgresql`'e geçirildi
  - `DATABASE_URL` → Supabase PostgreSQL connection string
  - `supabase/migrations/20260325_init.sql` — 30+ tablo, indexler, RLS, triggers, realtime publication (~400 satır)
- [x] 5.3 Auth sistemi Supabase Auth'a geçiş
  - `SupabaseAuthGuard` — cookie/header token → Supabase verify → lokal kullanıcı eşleme
  - `supabase-auth.service.ts` — Frontend Supabase auth wrapper (signUp, signIn, signOut, resetPassword, vb.)
  - `auth.store.ts` — hydrate Supabase session öncelikli, logout supabase.auth.signOut() çağırır
  - `api.ts` — request interceptor Supabase token öncelikli, 401 refresh Supabase'den dener
- [x] 5.4 API servislerini Supabase client'a dönüştürme
  - `auth.controller.ts` — SupabaseService injection + `POST /auth/supabase/sync` endpoint
  - `auth.service.ts` — `syncSupabaseUser()` metodu (email ile lokal kullanıcı eşleme/oluşturma)
  - Login/Register sayfaları Supabase auth öncelikli, legacy fallback
  - `auth.service.ts` (frontend) — `supabaseSync()` metodu eklendi
- [x] 5.5 Realtime — Socket.IO → Supabase Realtime (hibrit)
  - `lib/supabase-realtime.ts` — subscribe/unsubscribe yöneticisi (messages, dm, notifications, voice presence)
  - `hooks/use-realtime.ts` — useRealtimeMessages, useRealtimeDM, useRealtimeNotifications hook'ları
  - `realtime.gateway.ts` — Supabase token doğrulama fallback eklendi
  - Socket.IO korundu: typing, presence, voice signaling events
- [x] 5.6 Dosya depolama — Supabase Storage
  - `supabase-storage.service.ts` — SupabaseStorageService (avatar, banner, icon, attachment, emoji upload)
  - `storage.module.ts` — Hem S3 StorageService hem SupabaseStorageService export
  - Frontend `buildStorageUrl()` → Supabase Storage public URL desteği
- [x] 5.7 Frontend servis katmanı güncellemeleri
  - `socket.service.ts` — connect/connectVoice Supabase token öncelikli
  - Tüm auth flow'lar (login, register, hydrate, refresh, socket) Supabase-first, legacy fallback
- [x] 5.8 Hata kontrol — 0 TypeScript hatası

### Faz 6 — Bildirim Sistemi ✅
- [x] 6.1 Backend: `notifications.controller.ts` — REST endpoints (GET list, GET unread-count, PATCH read, PATCH read-all, DELETE, DELETE all)
- [x] 6.2 Backend: `notifications.service.ts` — deleteNotification + clearAll metotları eklendi
- [x] 6.3 Backend: `notifications.module.ts` — controller kayıt
- [x] 6.4 Frontend: `notification.service.ts` — API istemcisi (list, unreadCount, markRead, markAllRead, remove, clearAll)
- [x] 6.5 Frontend: `notification.store.ts` — Zustand store (fetch, addNotification, markRead, markAllRead, remove, clearAll, toggle)
- [x] 6.6 Frontend: `NotificationItem.tsx` — tip ikonları (8 tip), zaman damgası, okundu/sil aksiyonları
- [x] 6.7 Frontend: `NotificationDropdown.tsx` — animasyonlu panel, bell badge, Socket.IO realtime, dışarı tıkla kapat
- [x] 6.8 Frontend: `ServerSidebar.tsx` — NotificationDropdown entegrasyonu (settings ve avatar arasında)
- [x] 6.9 Hata kontrol — 0 TypeScript hatası

### Faz 7 — Premium Abonelik + Stripe + Premium Kimlik Genişlemesi ✅
> Temel + genişletme tamamlandı.

**✅ Tamamlanan (Temel Altyapı):**
- [x] 7.1 Prisma şema düzeltmesi — User modeline `stripeCustomerId` eklendi
- [x] 7.2 Backend `premium.service.ts` tam düzeltme
  - `@ts-nocheck` kaldırıldı, enum import'lar string literal'lere dönüştürüldü
  - `subscription` → `subscriptions` (çoğul dizi), `availableBoosts` → hesaplama, `expiresAt` → `endsAt`, `boostTier` → `boostLevel`
  - `stripeSubscriptionId` → `stripeId`, `stripePriceId` → Price lookup ile
  - Webhook handler'lar: `findFirst` + create/update pattern, Invoice `subscriptionId` FK, doğru field isimler
  - `getSubscription` → `findFirst` + orderBy (userId unique değil)
  - `getTierFromPriceId` → bireysel env var'lar
- [x] 7.3 Env config — Stripe bloku zaten mevcut (secretKey, webhookSecret, 4 priceId)
- [x] 7.4 Frontend `premium.service.ts` — API istemcisi (getSubscription, createCheckout, createPortal, getBoosts, boostServer, unboostServer)
- [x] 7.5 Frontend `premium.store.ts` — Zustand store (subscription, boostInventory, fetchSubscription, fetchBoosts)
- [x] 7.6 `SubscriptionPanel.tsx` — Abonelik yönetim paneli (plan detay, boost envanter, fatura geçmişi, Stripe Portal yönlendirme)
- [x] 7.7 `NitroModal.tsx` düzeltme — `api.post` → `premiumService.createCheckout(priceId)`, tier+billingPeriod → priceId lookup (NEXT_PUBLIC env)
- [x] 7.8 `usePremiumGate.ts` hook'u — özellik kilitleme sistemi (hasFeature, requireFeature, isPremium/isPlus/isUltra)
- [x] 7.9 SettingsDrawer'a "Premium" sekmesi eklendi (Crown ikon, SubscriptionPanel entegrasyonu)
- [x] 7.10 Hata kontrol — 0 TypeScript hatası

**✅ Genişletme (Tamamlandı):**
- [x] 7.11 Stripe webhook genişletme — `invoice.payment_failed` + `checkout.session.completed` handling, WebhookEvent modeli (idempotency + logging), retry/failure recovery
- [x] 7.12 Product/Price mapping — `ProductSyncService` (Stripe → DB sync, tier resolution, product listing)
- [x] 7.13 Billing history sayfası — `BillingHistoryPanel.tsx` (filtre, arama, toplam harcama, fatura listesi)
- [x] 7.14 Entitlement sync sistemi — `EntitlementService` (tier değişiminde grant/revoke, purchase/gift/reward kaynakları)
- [x] 7.15 Boost satın alma genişletme — Extra boost pack checkout, getUserBoosts, getServerBoosts, purchaseExtraBoosts
- [x] 7.16 One-time cosmetic purchase — `CosmeticModule` (backend service + controller), Stripe checkout for individual cosmetics, webhook entitlement grant
- [x] 7.17 Billing settings genişletme — `BillingSettingsPanel.tsx` (plan karşılaştırma, upgrade/downgrade, iptal onayı)
- [x] 7.18 Premium profile customization — `ProfileCustomizationPanel.tsx` (slot tabanlı kozmetik equip, entitlement doğrulama)
- [x] 7.19 Public profile cosmetic farkları — `getPublicProfile` endpoint + `PremiumProfileCard.tsx` (theme, name effect, avatar frame, tier badge)
- [x] 7.20 Profile showcase altyapısı — Schema showcase fields, `updateShowcase`/`getShowcase` endpoints, `ProfileShowcaseEditor` + `ProfileShowcaseDisplay` components

**Faz 7 bitiş hedefi:** Kullanıcı premium alabilsin, kozmetik satın alabilsin, boost kullanabilsin, billing geçmişini görebilsin, premium kimlik öğeleri profile yansısın.

### Faz 8 — Admin Panel + Moderasyon + Verification Sistemi ❌
> Admin paneli gerçek operasyon paneli olacak. Verification, güven ve moderasyon buradan yönetilecek.

**Admin Temel:**
- [x] 8.1 Admin dashboard (istatistikler)
- [x] 8.2 Kullanıcı yönetimi
- [x] 8.3 Sunucu yönetimi + raporlar
- [ ] 8.4 Audit log sistemi (Faza 5.7 audit log sekmesi bunu kullanacak)
- [ ] 8.5 İçerik moderasyon araçları

**Admin Role & Permission:**
- [ ] 8.6 Admin role / permission sistemi
  - Super Admin, Moderator, Support, Finance
  - Content Reviewer, Trust & Safety Reviewer

**Report & Moderation:**
- [ ] 8.7 Report queue sistemi
  - Kullanıcı / sunucu / mesaj / medya raporları
  - Profil / sosyal link raporları
- [ ] 8.8 Moderation actions
  - Warn, mute, timeout, suspend, ban, unban
- [ ] 8.9 Moderation action history
  - Kim ne yaptı, ne zaman, neden
- [ ] 8.10 Appeal / itiraz sistemi

**Verification Sistemi:**
- [ ] 8.11 Verification request sistemi
  - Kullanıcı verified başvurusu
  - Sunucu verified başvurusu
  - Creator verification başvurusu
  - Official / partner onay akışı altyapısı
- [ ] 8.12 Verification badge yönetimi
  - Verified User, Verified Server
  - Official, Creator, Staff
  - Partner benzeri rozet tipleri
  - BadgeRow'a entegrasyon (Faz 3 genişletme)

**Social Link Moderation:**
- [ ] 8.13 Social link moderation
  - İzinli domain whitelist / blacklist
  - Zararlı link kontrol mantığı
  - Link raporlama

**İçerik İnceleme:**
- [ ] 8.14 İçerik inceleme kuyruğu
  - Avatar, banner, server icon, server banner
  - Raporlanan görseller, bio metinleri, sosyal link'ler

**Güvenlik:**
- [ ] 8.15 Güvenlik / abuse paneli
  - Spam, çoklu hesap şüphesi, invite abuse
  - Anormal report artışı, fake verification girişimleri

**Premium Yönetimi:**
- [ ] 8.16 Premium / ödeme yönetimi admin tarafı
  - Aktif abonelik, başarısız ödeme, iade, fraud

**Dashboard Metrikleri:**
- [ ] 8.17 Dashboard KPI genişletme
  - DAU, premium dönüşüm, verified user/server sayıları
  - Creator server sayısı, report hacmi, moderation action hacmi
  - Ödeme başarısızlık oranı

**İç Notlar & Araçlar:**
- [ ] 8.18 Internal notes (kullanıcı/sunucu iç not)
- [ ] 8.19 Feature flags / bakım modu / emergency toggles

**Faz 8 bitiş hedefi:** Admin paneli gerçek operasyon paneli olsun. Verification sistemi, mavi tik / onaylı sunucu sistemi ve güven yapısı buradan yönetilsin.

### Faz 9 — Keşif + PWA + Sosyal Kimlik Genişletme + Son Dokunuşlar ❌
> Profile Card V2, sosyal linkler, level/xp, keşif, public profile, PWA polish.

**Keşif:**
- [ ] 9.1 Sunucu keşif sayfası (filtreleme, arama)
- [ ] 9.6 Discovery ranking sistemi
  - Trending, popular, new, verified, official, creator servers
  - Kategori bazlı keşif
- [ ] 9.7 Discovery trust filters
  - Verified only, official only, creator community
  - Boosted servers, report threshold kontrolü

**Profile Card V2:**
- [ ] 9.8 Profile Card V2
  - Aktif oyun + parti durumu (mevcut altyapı genişletme)
  - Dinlenen müzik kartı
  - Level / XP görünümü
  - Sosyal link alanları
  - Verification badge görünümü
  - Selected showcase alanları
  - Premium görünüm farkları
  - Mevcut UserProfileModal + GameActivityCard + BadgeRow + AvatarFrame üzerine inşa

**Rich Presence Genişletme:**
- [ ] 9.9 Rich Presence Expansion
  - Hangi oyunda, ne kadar süredir
  - Duo / party arıyor mu
  - Ne dinliyor (müzik presence)
  - Custom activity / rich status desteği
  - Provider bağımsız yapı (sonradan Spotify/oyun entegrasyonlarına açık abstraction)

**Sosyal Linkler:**
- [ ] 9.10 Social Links sistemi
  - Instagram, X/Twitter, YouTube, Twitch, TikTok, Steam, Spotify, Website
  - SVG sosyal ikonlar (`packages/icons` genişletme)
  - Premium row/card tasarımı
  - Profile + public profile render
  - Temiz grid görünüm (boş/yığılmış değil)

**Public Profile:**
- [ ] 9.11 Public Profile temel altyapısı
  - Paylaşılabilir profil URL (`/u/username`)
  - Public profile view
  - Verification badge + sosyal linkler + seçili oyunlar
  - Level görünümü + premium kozmetik görünümü

**Level / XP:**
- [ ] 9.12 User Level / XP sistemi
  - XP progression (mesaj, ses, etkileşim, günlük aktiflik)
  - Spam exploit'e dayanıklı mantık
  - Level badge / progress bar / glow alanı
  - Profile card + public profile entegrasyonu

**Server Trust & Discovery:**
- [ ] 9.13 Server trust görünümü
  - Verified server badge, official server badge, creator server badge
  - Partner benzeri future badge altyapısı
- [ ] 9.14 Public server card / server landing prep
  - Keşif kartında güçlü görsel yapı
  - Server cover, rozetler, kategori, aktif üye, güven sinyali, boost seviyesi

**PWA:**
- [ ] 9.2 PWA manifest + service worker
- [ ] 9.15 PWA install UX (install prompt, banner, mobil yönlendirme)
- [ ] 9.16 Offline / fallback ekranları

**Teknik Polish:**
- [ ] 9.3 Performans optimizasyonu (lazy load, code splitting)
- [ ] 9.4 SEO + meta tag'ler
- [ ] 9.17 Monitoring / error tracking hazırlığı
- [ ] 9.18 Analytics / event tracking
  - Signup, premium click, checkout, profile open
  - Server join, discovery click, verification apply, social link click

**Final:**
- [ ] 9.5 Final test + hata düzeltmeleri
- [ ] 9.19 Final polish
  - Empty states, loading states, skeletons
  - Motion polish, accessibility pass

**Faz 9 bitiş hedefi:** Kullanıcı zengin profil kartına sahip olsun, sosyal linklerini gösterebilsin, level/xp ilerlemesi yaşasın, sunucu keşfinde güven sinyalleri görsün, PWA olarak kullanabilsin.

---

## 📝 Önemli Notlar

1. **Baştan başlama YOK** — mevcut kod üzerine inşa et
2. **Modüler git** — dosyalar ~150 satır max
3. **Her adımda 0 TypeScript hatası** kontrol et
4. **Tek seferde bir faz** — bitirmeden diğerine geçme
5. **Backend artık Supabase hibrit** — NestJS + PostgreSQL (Supabase), Auth + Storage + Realtime Supabase-first
6. **`lucide-react` hala kurulu** — yeni `@vortex/icons` ile birlikte, kademeli geçiş
7. **Verification ≠ Premium** — doğrulama admin onaylı, premium satılır. Asla karışmamalı.
8. **Mevcut foundation'lar korunuyor:**
   - Faz 2: activity store, GameActivityCard, UserProfileModal → Faz 9'da genişletilecek
   - Faz 3: BadgeRow, PremiumBadge, AvatarFrame, PremiumTag → Faz 8'de verification badge, Faz 9'da showcase
   - Faz 4: Kozmetik mağaza → Faz 7'de one-time purchase genişletme
9. **Faza 5.7 Audit Log** → Faz 8.4'teki gerçek audit log backend'ini kullanacak (ayrı backend kurulmayacak)
10. **SVG ikon kullanımı devam** — emoji ikon kullanılmayacak, sosyal link ikonları `packages/icons` genişletilerek eklenecek

---

## 🔖 Nerede Kaldık?

> **Son durum:** Faz 7 tamamlandı (7.1–7.20). Faz 8'e geçiliyor.
> **Sıradaki:** Faz 8 (Admin + Verification + Moderation) → Faz 9 (Profile V2 + Social Links + Level + Discovery + PWA)
> **Aktif backend:** NestJS + PostgreSQL (Supabase) + Supabase Auth (hibrit) + Stripe
> **Aktif frontend:** Next.js (localhost:3000) — Supabase auth/realtime + premium + bildirim + kozmetik entegre

**Faz önceliği:**
1. ~~Faz 7 genişletme~~ ✅ Tamamlandı
2. Faz 8 — Admin/Verification/Moderation sistemi kurulsun
3. Faz 9 — Profile Card V2 + Social Links + Level + Discovery + PWA polish
