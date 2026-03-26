# VORTEX — Ana Proje Dokumantasyonu

> **Son Guncelleme:** 26 Mart 2026
> **Surum:** 0.9.0 (Faz 1 Admin Panel — 1.1–1.15 tamamlandi)
> **Durum:** Faz 1 (Admin Panel) aktif — 1.16 Premium/Odeme Yonetimi sirada

---

## 1. Projeye Genel Bakis

**VORTEX**, oyuncular, arkadas gruplari, topluluklar, yayincilar ve ozel sunucular icin tasarlanan modern bir sosyal platformdur.

Ana amac:
- Insanlarin burada vakit gecirmesi, topluluk kurmasi
- Ses odalarinda bulunmasi, profillerini sergilemesi
- Premium kozmetik satin almasi
- Oyun oynarken ve muzik dinlerken aktif kimligini gostermesi
- Sunucularini buyutmesi ve guclendirmesi

**Temel Farklilasmalar (Discord'dan Ayrisan):**
- Verified users / verified servers / official / creator ayrimi
- Zengin profil karti (aktif oyun, muzik, level/xp, sosyal linkler)
- Premium kozmetik kimlik sistemi (ayri dogrulama + ayri premium)
- Trust-driven discovery (guven odakli kesif)
- Public profile & paylasilabilir profil altyapisi
- Level/XP progression sistemi
- Kullanicinin "hesap" gibi degil "persona/karakter" gibi gorunmesi

---

## 2. Kritik Urun Kurali: Verification ≠ Premium

| Kavram | Tanim | Nasil Kazanilir | Para ile Satilir mi? |
|--------|--------|-----------------|----------------------|
| **Verification** | Guven ve dogrulama | Admin onayi | HAYIR |
| **Premium** | Kozmetik, kisisellestirme, ekstra ozellikler | Stripe odeme | EVET |

- `verification` = admin onayli guven rozeti (Verified User, Verified Server, Official, Creator, Staff, Partner)
- `premium` = kozmetik kimlik (animasyonlu isim, avatar cerceve, profil temasi, tag stili, vb.)

Bu iki kavram **ASLA** karistirilmaz.

---

## 3. Teknoloji Yigini

### Frontend
| Teknoloji | Surum | Kullanim |
|-----------|--------|----------|
| Next.js | 14.2.29 | App Router, SSR/SSG |
| React | 18.3.1 | UI framework |
| TypeScript | 5.6.3 | Tip guvenligi |
| Tailwind CSS | 3.4.14 | Utility-first CSS |
| Zustand | 4.5.5 | Client state yonetimi (persist) |
| @tanstack/react-query | 5.59.0 | Server state yonetimi |
| Socket.IO Client | 4.7.5 | Realtime events |
| framer-motion | 11.11.1 | Animasyonlar |
| Radix UI | cesitli | Erisilebilir UI primitifleri |
| react-hook-form + zod | 7.53.1 / 3.23.8 | Form validasyonu |

### Backend
| Teknoloji | Surum | Kullanim |
|-----------|--------|----------|
| NestJS | 10.3.8 | Backend framework (moduler) |
| Prisma | 5.22.0 | ORM + migration |
| PostgreSQL | Supabase | Veritabani |
| Stripe | 15.8.0 | Odeme, abonelik, webhook |
| Socket.IO | 4.7.5 | WebSocket realtime |
| argon2 | 0.40.3 | Sifre hashleme |
| otplib + qrcode | 12.0.1 / 1.5.4 | 2FA (TOTP) |

### Monorepo & Araclar
| Arac | Surum | Kullanim |
|------|--------|----------|
| pnpm | 9.1.0 | Paket yoneticisi |
| Turborepo | 2.0.0 | Monorepo build orchestration |
| Node.js | >= 20.0.0 | Runtime |

---

## 4. Mimari Yapi

```
Monorepo (pnpm + turbo)
├── apps/web         → Next.js 14 frontend (localhost:3000)
├── apps/api         → NestJS 10 backend (localhost:3001/api/v1)
└── packages/
    ├── types        → Paylasilan TypeScript tipleri
    ├── utils        → Paylasilan yardimci fonksiyonlar
    └── icons        → SVG ikon kutuphanesi (70+ ikon)
```

**Backend Mimarisi:** NestJS moduler mimari — her domain kendi module/controller/service uclusune sahip.
**Frontend Mimarisi:** Feature-based organizasyon — `features/`, `stores/`, `services/`, `hooks/`, `components/` ayrimi.
**Auth Akisi:** Backend JWT (access + refresh tokens). Supabase Auth frontend'den kaldirildi (BUGFIX_REPORT).
**Realtime:** Socket.IO (typing, presence, voice signaling) + Supabase Realtime (mesaj, DM, bildirim) hibrit.
**Odeme:** Stripe (abonelik + tek seferlik kozmetik satin alma + boost paket). Webhook ile senkron.
**ID Formati:** CUID (UUID degil).
**Response Formati:** Backend `{ data: payload }` wrapper, frontend auto-unwrap interceptor.

---

## 5. Klasor Yapisi

### Frontend (`apps/web/src/`)
```
app/                    → Next.js App Router
  (app)/                → Authenticated routes
  (auth)/               → Login, register, verify, reset
components/
  chat/                 → ChatPanel, MessageInput, MessageItem
  layout/               → ChannelList, DMList, MemberList, ServerSidebar
  ui/                   → Avatar, Badge, ContextMenu, Modal, Tooltip
features/
  activity/             → GameActivityCard, PartyStatusBadge
  admin/                → AdminDashboard, AdminUserList/Detail, AdminServerList/Detail,
                          AdminReportList/Queue, AdminAuditLog, AdminContentModeration,
                          AdminRoles, AdminModeration, AdminModerationHistory, AdminAppeals
  friends/              → AddFriend, BlockedList, FriendsList, FriendsPage, PendingRequests
  notifications/        → NotificationDropdown, NotificationItem
  premium/              → AvatarFrame, BillingHistoryPanel, BillingSettingsPanel,
                          NitroModal, PremiumBadge, PremiumName, PremiumProfileCard,
                          PremiumTag, ProfileCustomizationPanel, ProfileShowcaseDisplay,
                          ProfileShowcaseEditor, SubscriptionPanel
  profile/              → ProfileCard, UserProfileModal
  servers/settings/     → BansTab, InviteTab, MembersTab, OverviewTab, RolesTab, ServerSettingsModal
  settings/             → AccountPasswordSection, AppearanceSection, ProfileSection,
                          SessionsSection, SettingsDrawer, TwoFactorSection
  shop/                 → CosmeticCard, CosmeticDetailModal, CosmeticShopModal, InventoryPanel
  voice/                → SpeakingIndicator, VoiceRoom, VoiceRoomCard
hooks/                  → use-messages, use-permissions, use-realtime, use-socket, use-voice,
                          useCosmeticEffects, usePremiumGate, use-admin-permissions
lib/                    → supabase-realtime, supabase, utils
services/               → api, auth, cosmetic, friend, message, notification, premium,
                          server, socket, admin, supabase-auth
stores/                 → activity, appearance, auth, cosmetic, message, notification,
                          premium, server, ui
```

### Backend (`apps/api/src/`)
```
app.module.ts           → Ana modul
main.ts                 → Bootstrap (port 3001)
common/
  constants/types.ts    → Permission enum, boost levels, premium limits
  decorators/           → auth, current-user, permissions
  filters/              → global-exception.filter
  guards/               → jwt-auth, supabase-auth, admin, permission
  interceptors/         → response.interceptor (data wrapper)
config/env.config.ts    → Merkezi ortam yapilandirmasi
modules/
  admin/                → Dashboard, user/server mgmt, audit-log, content-moderation,
                          report-queue, moderation-action, appeal
  auth/                 → register, login, 2FA, sessions, jwt strategies
  channels/             → CRUD, permissions
  cosmetics/            → catalog, entitlements, purchase
  dm/                   → DM rooms, messages
  friends/              → friendship CRUD
  messages/             → channel messages, attachments, reactions
  notifications/        → CRUD + realtime
  premium/              → Stripe subscription, boost, billing, entitlement, product-sync
  prisma/               → DB client
  realtime/             → Socket.IO gateway
  servers/              → server CRUD, members, roles, invites, bans
  storage/              → S3 + Supabase Storage
  supabase/             → Supabase client (global)
  users/                → profile, public profile, showcase
  voice/                → voice signaling gateway
```

---

## 6. Domain Modelleri (Prisma Semasi)

**Toplam: 46+ model, ~350+ alan**

Kullanici & Kimlik: User (25), Profile (11), Session (8), EmailVerification (5), PasswordReset (5), TwoFactorAuth (5)
Sosyal: Friendship (4), FriendRequest (6), Block (4)
Sunucu & Kanal: Server (12), ServerMember (6), Role (10), MemberRole (2), ChannelPermissionOverwrite (5), ChannelCategory (5), Channel (12), VoiceRoomPresence (6)
Mesajlasma: Message (11), MessageAttachment (8), MessageReaction (4), PinnedMessage (4), Thread (10)
DM: DMRoom (4), DMRoomMember (5), DMMessage (6), DMMessageAttachment (7)
Premium & Odeme: Product (5), Price (8), Subscription (10), Invoice (7), WebhookEvent (7)
Boost & Kozmetik: BoostInventory (5), ServerBoost (5), CosmeticItem (9), UserEntitlement (6)
Sunucu Ozellestirme: ServerEmoji (6), ServerSticker (5), ServerInvite (10)
Moderasyon & Yonetim: AuditLog (9), Report (13), UserBan (5), ServerMute (5), Webhook (6), ModerationAction (14), Appeal (11)
Bildirim: Notification (8)

---

## 7. Faz Yapisi (Yeni Plan)

VORTEX'in faz yapisi asagidaki gibidir. Her faz sirasinda islenecektir.

### FAZ 1 — Admin Paneli (AKTIF)
Admin paneli: dashboard, kullanici/sunucu yonetimi, audit log, icerik moderasyonu, rol/permission, report queue, moderation actions/history, appeal, verification, social link moderation, icerik inceleme, abuse paneli, premium yonetimi, dashboard KPI, internal notes, feature flags.

### FAZ 2 — Kullanici Sistemi ve Profil Yapisi
Kayit/giris, profil sistemi, premium profil ogeleri, sosyal linkler, verification ve rozetler, public profile.

### FAZ 3 — Oyun Varligi, Muzik ve Level Sistemi
Game presence, music presence, level/XP sistemi.

### FAZ 4 — Sunucu Sistemi
Sunucu olusturma, kanal sistemi, rol ve izin sistemi, davet sistemi, verified/official/creator server.

### FAZ 5 — Mesajlasma ve DM Sistemi
Sunucu ici mesajlasma, thread sistemi, DM ve grup DM.

### FAZ 6 — Ses Odalari
Ses kanali temeli, sosyal ses odasi deneyimi, gelecek altyapi (ekran paylasimi, goruntulu gorusme).

### FAZ 7 — Premium, Nitro, Boost, Kozmetik
Nitro, Pro Nitro, boost, kozmetik magazasi, billing sistemi.

### FAZ 8 — Discovery / Kesif Sistemi
Sunucu kesif sayfasi, trust filters, public server card.

### FAZ 9 — PWA, Mobil Uyum ve Performans
PWA, mobil uyum, performans optimizasyonu.

### FAZ 10 — Tasarim Sistemi ve Gorsel Kimlik
Genel tasarim dili, SVG ikon sistemi, profil karti tasarim dili.

### FAZ 11 — Guvenlik ve Sistem Kurallari
Teknik guvenlik, kurumsal kurallar.

---

## 8. Su Anki Durum

### Tamamlanan Calismalar

**Eski Is Plani (Tamamlanan):**
- Faza 1: Auth Sayfalari (verify email, forgot/reset password)
- Faza 2: Ayarlar Paneli (6 sekme)
- Faza 3: Profil Modali
- Faza 4: Arkadaslik Sistemi
- Faza 5: Sunucu Ayarlari (5.7 Audit Log haric)

**Yeni Vizyon Fazlari (Tamamlanan):**
- Faz 1: Tasarim Sistemi Temeli (icons, premium renkler, utility siniflar)
- Faz 2: Oyuncu Varlik Sistemi + Ses Odasi Gorsel Yenileme
- Faz 3: Premium Kimlik Altyapisi (PremiumName, BadgeRow, AvatarFrame, PremiumTag)
- Faz 4: Kozmetik Magaza Altyapisi
- Faz 5: Supabase Backend Migrasyonu (DB, Auth, Realtime, Storage)
- Faz 6: Bildirim Sistemi
- Faz 7: Premium Abonelik + Stripe + Premium Kimlik Genislemesi (7.1-7.20)

**Faz 1 (Admin Panel) — AKTIF (1.1–1.15 tamamlandi):**
- 1.1 Dashboard
- 1.2 Kullanici yonetimi
- 1.3 Sunucu yonetimi + raporlar
- 1.4 Audit log sistemi
- 1.5 Icerik moderasyon araclari
- 1.6 Admin role/permission sistemi
- 1.7 Report queue sistemi
- 1.8 Moderation actions (warn, mute, timeout, suspend, ban)
- 1.9 Moderation action history
- 1.10 Appeal/itiraz sistemi
- 1.11 Verification request sistemi
- 1.12 Verification badge yonetimi
- 1.13 Social link moderation
- 1.14 Icerik inceleme kuyrugu
- 1.15 Guvenlik/abuse paneli

**Siradaki:** 1.16 Premium/Odeme Yonetimi (Admin)

### Bugfix Gecmisi (26 Mart 2026)
- tsconfig target ES2017 → ES2020 (BigInt destegi)
- InviteTab response type duzeltmesi (auto-unwrap interceptor uyumu)
- notification.store.ts implicit any duzeltmesi
- Prisma $transaction kaldirildi (Supabase pooler uyumsuzlugu — 9 kullanim, 4 dosya)
- SQL migration guncellendi (eksik tablolar ve kolonlar)
- Login requiresTwoFactor runtime hatasi duzeltildi (null guard + auth endpoint refresh bypass)

---

## 9. Kodlama Kurallari

1. **Bastan baslama YOK** — mevcut kod uzerine insa et
2. **Moduler yapi** — dosyalar 80-150 satir, 180+ bolunsun, 220+ kabul edilmez
3. **Her adimda 0 TypeScript hatasi** — adim atilmadan once kontrol edilir
4. **Tek seferde bir faz** — bitirmeden digerine gecme
5. **Feature-based organizasyon** — components, hooks, services, stores, schemas, types, utils, api
6. **Import tutarliligi** — `@vortex/types`, `@vortex/utils`, `@vortex/icons` workspace paketleri
7. **Backend moduler** — NestJS module/controller/service uclusu
8. **Prisma schema tek dosya** — `apps/api/prisma/schema.prisma`
9. **Circular dependency cozumu** — `@Inject(forwardRef(() => Service))` kullanimi
10. **Business logic ile UI ayrilacak** — tek dosyaya yuzlerce satir kod yigilmayacak
11. **Tekrar eden kod azaltilacak** — reusable component mantigi korunacak
12. **Hardcoded tekrarlar minimum** — magic string kullanimindan kacinilacak
13. **Mevcut mimari bozulmadan genisletme yapilacak**
14. **Faz disiplini** — aktif faz tamamlanmadan baska faza gecilmez, hata varsa oncelik duzeltme
15. **Alt gorev disiplini** — buyuk isler kucuk alt gorevlere bolunur, bir alt gorev green olmadan digerine gecilmez

---

## 10. Tasarim Kurallari

1. **SVG ikon kullanimi** — emoji ikon kullanilmaz, `@vortex/icons` veya `lucide-react`
2. **Premium renkler** — gold, silver, diamond, aurora (Tailwind config'de tanimli)
3. **Glass card efekti** — `glass-card` utility sinifi (backdrop-blur + border)
4. **Animasyonlar** — framer-motion ile tutarli easing ve sure
5. **Karanlik tema oncelikli** — tum UI dark mode baz alinarak tasarlanir
6. **Tailwind utility-first** — inline style yerine Tailwind siniflari
7. **Radix UI primitifleri** — erisilebilir dialog, dropdown, tooltip, switch
8. **Modern, premium, profesyonel** — sofistike, guclu gorsel hiyerarsi
9. **Discord'dan ayrisan tasarim** — kullanici "bu duz Discord clone degil" demeli

---

## 11. Kalite Kapisi

Bir gorev ancak su durumda tamamlanmis sayilir:
- TypeScript hatasi 0
- Lint hatasi 0
- Build basarili
- Runtime hatasi yok
- UI aciliyor
- Temel akis calisiyor
- Import/export hatalari yok
- Bos state, loading state, error state kontrol edildi
- Dokumantasyon guncellendi
- Sonraki gorev net sekilde yazildi

---

## 12. Yasaklar

- Faz bitmeden baska faza gecmek
- Emoji icon ile UI tamamlamak
- Cok uzun tek dosya yazmak
- Fake button / fake page birakmak
- Placeholder mantigi ile kritik akislari gecistirmek
- Verification ile premium'u karistirmak
- Bastan yeniden baslamak
- Calismayan ama "sonra duzeltilir" denilen kritik feature birakmak
- Sirf hizli bitsin diye mimariyi bozmak

---

## 13. Ortam Yapilandirmasi

### Backend Degiskenler (`apps/api/.env`)
```
NODE_ENV=development
PORT=3001
CORS_ORIGINS=http://localhost:3000
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
DATABASE_URL=postgresql://...@supabase
SUPABASE_URL=https://...supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PLUS_MONTHLY_PRICE_ID=price_...
STRIPE_PLUS_YEARLY_PRICE_ID=price_...
STRIPE_ULTRA_MONTHLY_PRICE_ID=price_...
STRIPE_ULTRA_YEARLY_PRICE_ID=price_...
STORAGE_ENDPOINT=...
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...
STORAGE_BUCKET=vortex
```

### Frontend Degiskenler (`apps/web/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_STRIPE_PLUS_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_PLUS_YEARLY=price_...
NEXT_PUBLIC_STRIPE_ULTRA_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_ULTRA_YEARLY=price_...
```

---

## 14. Referans Dosyalar

| Dosya | Aciklama |
|-------|----------|
| `VORTEX_MASTER_DOC.md` | Bu dosya — ana referans dokumani |
| `PROGRESS.md` | Faz faz ilerleme takibi (checklist) |
| `CHANGELOG.md` | Yapilan degisikliklerin kayit defteri |
| `NEXT_TASK.md` | Aktif gorev ve siradaki is |
| `BUGFIX_REPORT.md` | Hata duzeltme kaydi |
