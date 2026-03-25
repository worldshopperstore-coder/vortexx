# VORTEX — Ana Proje Dokümantasyonu

> **Son Güncelleme:** 25 Mart 2026  
> **Sürüm:** 0.7.0 (Faz 7 tamamlandı)  
> **Durum:** Faz 7 tamamlandı. Faz 8'e geçilecek.

---

## 1. Projeye Genel Bakış

**Vortex**, oyuncular ve topluluklar için tasarlanmış premium gaming sosyal ses platformudur.

Discord klonu **DEĞİLDİR**. Animasyonlu kimlik sistemi, oyun varlığı (game presence), görsel ses odaları, premium kozmetik altyapısı ve güven odaklı doğrulama (verification) sistemiyle farklılaşır.

**Temel Farklılaştırıcılar:**
- Verified users / verified servers / official / creator ayrımı
- Zengin profil kartı (aktif oyun, müzik, level/xp, sosyal linkler)
- Premium kozmetik kimlik sistemi (ayrı doğrulama + ayrı premium)
- Trust-driven discovery (güven odaklı keşif)
- Public profile & paylaşılabilir profil altyapısı
- Level/XP progression sistemi

---

## 2. Kritik Ürün Kuralı: Verification ≠ Premium

| Kavram | Tanım | Nasıl Kazanılır | Para ile Satılır mı? |
|--------|--------|-----------------|----------------------|
| **Verification** | Güven ve doğrulama | Admin onayı | ❌ HAYIR |
| **Premium** | Kozmetik, kişiselleştirme, ekstra özellikler | Stripe ödeme | ✅ EVET |

Bu iki kavram **ASLA** karışmamalıdır. Verified badge satılamaz. Premium abonelik doğrulama sağlamaz.

- `verification` = admin onaylı güven rozeti (Verified User, Verified Server, Official, Creator, Staff, Partner)
- `premium` = kozmetik kimlik (animasyonlu isim, avatar çerçeve, profil teması, tag stili, vb.)

---

## 3. Teknoloji Yığını

### Frontend
| Teknoloji | Sürüm | Kullanım |
|-----------|--------|----------|
| Next.js | 14.2.29 | App Router, SSR/SSG |
| React | 18.3.1 | UI framework |
| TypeScript | 5.6.3 | Tip güvenliği |
| Tailwind CSS | 3.4.14 | Utility-first CSS |
| Zustand | 4.5.5 | Client state yönetimi (persist) |
| @tanstack/react-query | 5.59.0 | Server state yönetimi |
| Socket.IO Client | 4.7.5 | Realtime events |
| @supabase/supabase-js | 2.100.0 | Auth + Realtime + Storage |
| framer-motion | 11.11.1 | Animasyonlar |
| Radix UI | çeşitli | Erişilebilir UI primitifleri |
| react-hook-form + zod | 7.53.1 / 3.23.8 | Form validasyonu |
| date-fns | 4.1.0 | Tarih formatlama |

### Backend
| Teknoloji | Sürüm | Kullanım |
|-----------|--------|----------|
| NestJS | 10.3.8 | Backend framework (modüler) |
| Prisma | 5.14.0 | ORM + migration |
| PostgreSQL | Supabase | Veritabanı |
| Supabase Auth | - | JWT auth, oturum yönetimi |
| Stripe | 15.8.0 | Ödeme, abonelik, webhook |
| Socket.IO | 4.7.5 | WebSocket realtime |
| @aws-sdk/client-s3 | 3.600.0 | S3 uyumlu dosya depolama |
| argon2 | 0.40.3 | Şifre hashleme |
| otplib + qrcode | 12.0.1 / 1.5.4 | 2FA (TOTP) |
| sharp | 0.33.4 | Görsel işleme |

### Monorepo & Araçlar
| Araç | Sürüm | Kullanım |
|------|--------|----------|
| pnpm | 9.1.0 | Paket yöneticisi |
| Turborepo | 2.0.0 | Monorepo build orchestration |
| Node.js | >= 20.0.0 | Runtime |
| Prettier | 3.2.5 | Kod formatlama |

---

## 4. Mimari Yapı

```
Monorepo (pnpm + turbo)
├── apps/web         → Next.js 14 frontend
├── apps/api         → NestJS 10 backend (localhost:3001/api/v1)
└── packages/
    ├── types        → Paylaşılan TypeScript tipleri
    ├── utils        → Paylaşılan yardımcı fonksiyonlar
    └── icons        → SVG ikon kütüphanesi (70+ ikon)
```

**Backend Mimarisi:** NestJS modüler mimari — her domain kendi module/controller/service üçlüsüne sahip.

**Frontend Mimarisi:** Feature-based organizasyon — `features/`, `stores/`, `services/`, `hooks/`, `components/` ayrımı.

**Auth Akışı:** Supabase Auth öncelikli, legacy JWT fallback. Hibrit yapı.

**Realtime:** Socket.IO (typing, presence, voice signaling) + Supabase Realtime (mesaj, DM, bildirim) hibrit.

**Ödeme:** Stripe (abonelik + tek seferlik kozmetik satın alma + boost paket). Webhook ile senkron.

---

## 5. Klasör Yapısı

### Frontend (`apps/web/src/`)

```
apps/web/src/
├── app/                          # Next.js App Router
│   ├── (app)/                    # Authenticated routes
│   ├── (auth)/                   # Login, register, verify, reset
│   ├── globals.css               # Global styles + premium utilities
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing
│
├── components/
│   ├── chat/                     # ChatPanel, MessageInput, MessageItem
│   ├── layout/                   # ChannelList, DMList, MemberList, ServerSidebar
│   └── ui/                       # Avatar, Badge, ContextMenu, Modal, Tooltip
│
├── features/
│   ├── activity/                 # GameActivityCard, PartyStatusBadge
│   ├── friends/                  # AddFriend, BlockedList, FriendsList, FriendsPage, PendingRequests
│   ├── notifications/            # NotificationDropdown, NotificationItem
│   ├── premium/                  # AvatarFrame, BillingHistoryPanel, BillingSettingsPanel,
│   │                             # NitroModal, PremiumBadge, PremiumName, PremiumProfileCard,
│   │                             # PremiumTag, ProfileCustomizationPanel, ProfileShowcaseDisplay,
│   │                             # ProfileShowcaseEditor, SubscriptionPanel
│   ├── profile/                  # ProfileCard, UserProfileModal
│   ├── servers/settings/         # BansTab, InviteTab, MembersTab, OverviewTab, RolesTab, ServerSettingsModal
│   ├── settings/                 # AccountPasswordSection, AppearanceSection, ProfileSection,
│   │                             # SessionsSection, SettingsDrawer, TwoFactorSection
│   ├── shop/                     # CosmeticCard, CosmeticDetailModal, CosmeticShopModal, InventoryPanel
│   └── voice/                    # SpeakingIndicator, VoiceRoom, VoiceRoomCard
│
├── hooks/
│   ├── use-messages.ts           # Mesaj çekme hook'u
│   ├── use-permissions.ts        # İzin kontrol hook'u
│   ├── use-realtime.ts           # Supabase Realtime subscription
│   ├── use-socket.ts             # Socket.IO event hook
│   ├── use-voice.ts              # Ses odası durumu
│   ├── useCosmeticEffects.ts     # Kozmetik render hook
│   └── usePremiumGate.ts         # Premium özellik kilitleme
│
├── lib/
│   ├── supabase-realtime.ts      # Supabase Realtime yöneticisi
│   ├── supabase.ts               # Supabase client
│   └── utils.ts                  # Yardımcı fonksiyonlar
│
├── services/
│   ├── api.ts                    # Axios base client + interceptors
│   ├── auth.service.ts           # Auth API istemcisi
│   ├── cosmetic.service.ts       # Kozmetik mağaza API
│   ├── friend.service.ts         # Arkadaşlık sistemi API
│   ├── message.service.ts        # Mesaj API
│   ├── notification.service.ts   # Bildirim API
│   ├── premium.service.ts        # Premium/billing API
│   ├── server.service.ts         # Sunucu yönetimi API
│   ├── socket.service.ts         # Socket.IO servisi
│   └── supabase-auth.service.ts  # Supabase Auth wrapper
│
└── stores/
    ├── activity.store.ts         # Oyun aktivitesi
    ├── appearance.store.ts       # Görünüm tercihleri
    ├── auth.store.ts             # Oturum yönetimi
    ├── cosmetic.store.ts         # Kozmetik mağaza
    ├── message.store.ts          # Mesajlar
    ├── notification.store.ts     # Bildirimler
    ├── premium.store.ts          # Premium abonelik
    ├── server.store.ts           # Sunucu
    └── ui.store.ts               # UI durumu
```

### Backend (`apps/api/src/`)

```
apps/api/src/
├── app.module.ts                 # Ana modül (tüm alt modüller kayıtlı)
├── main.ts                       # Bootstrap (port 3001)
│
├── common/
│   ├── constants/types.ts        # Permission enum, boost levels, premium limits
│   ├── decorators/               # auth.decorators.ts, current-user.decorator.ts
│   ├── filters/                  # global-exception.filter.ts
│   ├── guards/                   # jwt-auth.guard.ts, supabase-auth.guard.ts
│   └── interceptors/             # response.interceptor.ts
│
├── config/
│   └── env.config.ts             # Merkezi ortam yapılandırması
│
└── modules/
    ├── admin/                    # admin.module.ts (Faz 8 placeholder)
    ├── auth/                     # controller, service, module, dto/, strategies/
    ├── channels/                 # controller, service, module
    ├── cosmetics/                # controller, service, module (Faz 7.16)
    ├── dm/                       # controller, service, module
    ├── friends/                  # controller, service, module
    ├── messages/                 # controller, service, module, dto/
    ├── notifications/            # controller, service, module
    ├── premium/                  # controller, service, module, entitlement.service, product-sync.service
    ├── prisma/                   # module, service (DB client)
    ├── realtime/                 # gateway, module (Socket.IO)
    ├── servers/                  # controller, service, module, dto/
    ├── storage/                  # service, supabase-storage.service, multer.config, module
    ├── supabase/                 # module, service (global Supabase client)
    ├── users/                    # controller, service, module, dto/
    └── voice/                    # gateway, module (sesli arama sinyalizasyonu)
```

### Paketler (`packages/`)

```
packages/
├── icons/src/
│   ├── index.ts                  # Barrel export
│   ├── types.ts                  # IconProps interface
│   ├── VortexLogo.tsx            # Marka logoları
│   ├── nav.tsx                   # 15 navigasyon ikonu
│   ├── social.tsx                # 12 sosyal ikon
│   ├── voice.tsx                 # 11 ses/medya ikonu
│   ├── status.tsx                # 5 durum ikonu + StatusDot
│   ├── premium.tsx               # 10 premium/monetizasyon ikonu
│   └── action.tsx                # 17 aksiyon ikonu
│
├── types/src/
│   └── index.ts                  # Tüm tipler, enumlar, arayüzler, sabitler
│
└── utils/src/
    └── index.ts                  # Yardımcı fonksiyonlar
```

---

## 6. Domain Modelleri (Prisma Şeması)

**Toplam: 46 model, ~350+ alan**

### Kullanıcı & Kimlik
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| User | 25 | Temel kullanıcı (email, username, tag, avatar, banner, status, premium tier, badges, stripeCustomerId) |
| Profile | 11 | Profil uzantıları (animatedName, nameEffect, avatarFrame, profileTheme, showcase JSON alanları) |
| Session | 8 | Oturum yönetimi (refresh token, cihaz bilgisi, süre) |
| EmailVerification | 5 | E-posta doğrulama token'ları |
| PasswordReset | 5 | Şifre sıfırlama token'ları |
| TwoFactorAuth | 5 | 2FA TOTP gizli anahtarı & kurtarma kodları |

### Sosyal
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| Friendship | 4 | Arkadaşlık ilişkileri |
| FriendRequest | 6 | Bekleyen arkadaşlık istekleri |
| Block | 4 | Engelleme listesi |

### Sunucu & Kanal
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| Server | 12 | Sunucu meta verisi (ad, ikon, banner, boost, vanity URL, discoverable) |
| ServerMember | 6 | Sunucu üyeliği |
| Role | 10 | Sunucu rolleri (izinler BigInt string, renk, pozisyon) |
| MemberRole | 2 | Üye-rol eşlemesi |
| ChannelPermissionOverwrite | 5 | Kanal bazlı izin geçersiz kılma |
| ChannelCategory | 5 | Kanal gruplandırma |
| Channel | 12 | Metin/ses kanalları (tip, slowmode, bitrate, userLimit, NSFW) |
| VoiceRoomPresence | 6 | Aktif ses bağlantıları |

### Mesajlaşma
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| Message | 11 | Kanal mesajları |
| MessageAttachment | 8 | Mesaj dosya ekleri |
| MessageReaction | 4 | Mesaj emoji tepkileri |
| PinnedMessage | 4 | Sabitlenmiş mesajlar |
| Thread | 10 | İleti dizileri |

### DM
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| DMRoom | 4 | Özel mesaj odaları |
| DMRoomMember | 5 | DM oda üyeliği |
| DMMessage | 6 | Özel mesajlar |
| DMMessageAttachment | 7 | DM ek dosyaları |

### Premium & Ödeme
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| Product | 5 | Stripe abonelik ürünleri |
| Price | 8 | Stripe fiyatlandırma (birim, para birimi, fatura aralığı) |
| Subscription | 10 | Aktif kullanıcı abonelikleri |
| Invoice | 7 | Faturalar (tutar, durum, PDF URL) |
| WebhookEvent | 7 | Stripe webhook event logu (idempotency, retry) |

### Boost & Kozmetik
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| BoostInventory | 5 | Kullanıcı boost bakiyesi |
| ServerBoost | 5 | Aktif sunucu boost'ları |
| CosmeticItem | 9 | Kozmetik ürünler (anahtar, tip, nadirlik, gerekli tier, fiyat) |
| UserEntitlement | 6 | Kullanıcı kozmetik sahipliği (kaynak: subscription/purchase/gift/reward) |

### Sunucu Özelleştirme
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| ServerEmoji | 6 | Özel emojiler |
| ServerSticker | 5 | Özel çıkartmalar |
| ServerInvite | 10 | Sunucu davetleri |

### Moderasyon & Yönetim
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| AuditLog | 9 | Denetim izi (aksiyon, hedef, sebep, değişiklikler) |
| Report | 8 | Raporlar (durum: pending/reviewed/resolved/dismissed) |
| UserBan | 5 | Sunucu yasakları |
| ServerMute | 5 | Sunucu susturmaları |
| Webhook | 6 | Sunucu webhook'ları |

### Bildirim
| Model | Alan Sayısı | Açıklama |
|-------|-------------|----------|
| Notification | 8 | Kullanıcı bildirimleri |

---

## 7. Tip Sistemi (`packages/types`)

### Enumlar (13)
| Enum | Değerler |
|------|----------|
| UserStatus | ONLINE, IDLE, DND, INVISIBLE, OFFLINE |
| ChannelType | TEXT, VOICE, ANNOUNCEMENT, THREAD, FORUM, DM, GROUP_DM |
| MessageType | DEFAULT, REPLY, SYSTEM, BOOST, MEMBER_JOIN, THREAD_CREATED |
| NotificationType | FRIEND_REQUEST, FRIEND_ACCEPTED, SERVER_INVITE, MENTION, REPLY, REACTION, SYSTEM, PREMIUM |
| SubscriptionStatus | ACTIVE, CANCELED, PAST_DUE, INCOMPLETE, TRIALING |
| PremiumTier | NONE, VORTEX_PLUS, VORTEX_ULTRA |
| FriendRequestStatus | PENDING, ACCEPTED, DECLINED |
| AuditLogAction | 14 aksiyon (SERVER_UPDATE, CHANNEL_CREATE/UPDATE/DELETE, MEMBER_KICK/BAN/UNBAN/TIMEOUT, ROLE_*, MESSAGE_DELETE, vb.) |
| GameActivityType | PLAYING, STREAMING, LISTENING, WATCHING, COMPETING, CUSTOM |
| PartyStatus | NONE, LOOKING_FOR_DUO, LOOKING_FOR_PARTY, IN_PARTY, IN_MATCH, OPEN_TO_PLAY |
| VoiceRoomTheme | DEFAULT, CHILL, DUO, RANKED, PARTY, MUSIC |
| CosmeticType | AVATAR_FRAME, NAME_EFFECT, TAG_STYLE, PROFILE_THEME, BADGE, BANNER |
| CosmeticRarity | COMMON, UNCOMMON, RARE, EPIC, LEGENDARY |

### Sabitler (3)
| Sabit | Açıklama |
|-------|----------|
| Permission | BitField izin bayrakları (46 bayrak) |
| SERVER_BOOST_LEVELS | Boost seviye meta verisi (0-3: minBoosts, maxBitrate, banner, vanityUrl) |
| PREMIUM_LIMITS | Tier limitleri (uploadMb, boosts, animatedAvatar, nameEffect, vb.) |

### Arayüzler (23+)
`IUser`, `IUserPublic`, `IServer`, `IServerMember`, `IRole`, `IChannelCategory`, `IChannel`, `IMessage`, `IMessagePreview`, `IAttachment`, `IReaction`, `IDMRoom`, `INotification`, `SocketEvents`, `ApiResponse<T>`, `ApiError`, `CursorPagination`, `CursorPage<T>`, `IGameActivity`, `IVoiceParticipant`, `ICosmeticItem`, `IUserEntitlement`, `IActiveCosmetics`

---

## 8. Tamamlanan Fazlar

### Eski İş Planı (Tamamlanan)
| Faz | Konu | Durum |
|-----|------|-------|
| Faza 1 | Auth Sayfaları (Verify, Forgot/Reset Password) | ✅ |
| Faza 2 | Ayarlar Paneli (6 sekme) | ✅ |
| Faza 3 | Profil Modalı | ✅ |
| Faza 4 | Arkadaşlık Sistemi | ✅ |
| Faza 5 | Sunucu Ayarları (5.7 Audit Log hariç) | ✅ |

### Yeni Vizyon Fazları (Tamamlanan)

#### Faz 1 — Tasarım Sistemi Temeli ✅
- `packages/icons` (70+ SVG ikon, 7 kategori)
- Tailwind config: premium renkler, glow shadow'lar, animasyonlar, z-index
- globals.css: premium utility sınıfları (glass-card, badge-premium, shimmer, btn-premium)

#### Faz 2 — Oyuncu Varlık Sistemi + Ses Odası Görsel Yenileme ✅
- Oyun aktivite tipleri, activity store
- GameActivityCard (compact + full), PartyStatusBadge
- VoiceRoomCard (temalı: chill/duo/ranked/party/music)
- SpeakingIndicator + SoundWave
- ChannelList, MemberList, UserProfileModal entegrasyonları

#### Faz 3 — Premium Kimlik Altyapısı ✅
- PremiumName (gradient/gold/shimmer/aurora)
- PremiumBadge (10 rozet tipi), BadgeRow
- AvatarFrame (glow/gold-ring/aurora-ring/diamond-ring/fire)
- PremiumTag (default/gradient/gold/holographic)
- UserProfileModal premium yenileme

#### Faz 4 — Kozmetik Mağaza Altyapısı ✅
- Mağaza veri modelleri (CosmeticType, CosmeticRarity, ICosmeticItem)
- CosmeticShopModal (arama, 7 kategori, grid)
- CosmeticDetailModal (önizleme, rarity glow, satın alma)
- InventoryPanel (tipe göre gruplu, aktif/pasif toggle)
- useCosmeticEffects hook

#### Faz 5 — Supabase Backend Migrasyonu ✅
- Supabase proje kurulumu, SupabaseModule + SupabaseService
- PostgreSQL şema (46 model, indexler, RLS, triggers)
- Auth: SupabaseAuthGuard, supabase-auth.service.ts, hibrit JWT
- Realtime: Socket.IO + Supabase Realtime hibrit
- Storage: SupabaseStorageService + S3 fallback

#### Faz 6 — Bildirim Sistemi ✅
- Backend: notifications controller/service/module (6 endpoint)
- Frontend: notification.service.ts, notification.store.ts
- NotificationItem (8 tip ikonu), NotificationDropdown
- ServerSidebar entegrasyonu, Socket.IO realtime

#### Faz 7 — Premium Abonelik + Stripe + Kimlik Genişlemesi ✅

**Temel (7.1-7.10):**
- Stripe entegrasyonu (checkout, portal, webhook)
- Prisma şema güncellemesi (stripeCustomerId)
- premium.service.ts (abonelik CRUD, boost, webhook)
- premium.controller.ts (9+ endpoint)
- Frontend: premium.service.ts, premium.store.ts
- SubscriptionPanel, NitroModal (priceId lookup)
- usePremiumGate hook (özellik kilitleme)
- SettingsDrawer Premium sekmesi

**Genişletme (7.11-7.20):**
- 7.11: Stripe webhook genişletme — invoice.payment_failed + checkout.session.completed, WebhookEvent modeli (idempotency + logging), retry/failure recovery
- 7.12: ProductSyncService — Stripe→DB sync, tier çözümleme, ürün listeleme
- 7.13: BillingHistoryPanel — filtre, arama, toplam harcama, fatura listesi
- 7.14: EntitlementService — tier değişiminde grant/revoke, purchase/gift/reward kaynakları
- 7.15: Boost satın alma — extra boost pack checkout, getUserBoosts, getServerBoosts
- 7.16: CosmeticModule — backend service+controller, Stripe checkout tek seferlik kozmetik, webhook entitlement
- 7.17: BillingSettingsPanel — plan karşılaştırma, upgrade/downgrade, iptal onayı
- 7.18: ProfileCustomizationPanel — slot tabanlı kozmetik equip, entitlement doğrulama
- 7.19: PremiumProfileCard — getPublicProfile endpoint, theme/name effect/avatar frame görselleştirme
- 7.20: Profile showcase — schema showcase alanları, updateShowcase/getShowcase endpoint'leri, ProfileShowcaseEditor + ProfileShowcaseDisplay

---

## 9. Açık Fazlar

### Faz 8 — Admin Panel + Moderasyon + Verification Sistemi ❌

| # | Görev | Açıklama |
|---|-------|----------|
| 8.1 | Admin dashboard | İstatistikler (DAU, premium, verified sayıları) |
| 8.2 | Kullanıcı yönetimi | Kullanıcı listesi, arama, detay, aksiyonlar |
| 8.3 | Sunucu yönetimi + raporlar | Sunucu listesi, rapor yönetimi |
| 8.4 | Audit log sistemi | Moderasyon denetim izi (Faza 5.7 bunu kullanacak) |
| 8.5 | İçerik moderasyon araçları | Avatar/banner/bio inceleme |
| 8.6 | Admin role/permission sistemi | Super Admin, Moderator, Support, Finance, Content Reviewer, Trust & Safety |
| 8.7 | Report queue sistemi | Kullanıcı/sunucu/mesaj/medya/profil raporları |
| 8.8 | Moderation actions | Warn, mute, timeout, suspend, ban, unban |
| 8.9 | Moderation action history | Kim ne yaptı, ne zaman, neden |
| 8.10 | Appeal/itiraz sistemi | Kullanıcı itiraz akışı |
| 8.11 | Verification request sistemi | Kullanıcı/sunucu/creator verified başvurusu, official/partner onay |
| 8.12 | Verification badge yönetimi | Verified User/Server, Official, Creator, Staff, Partner rozetleri + BadgeRow entegrasyonu |
| 8.13 | Social link moderation | Domain whitelist/blacklist, zararlı link kontrol |
| 8.14 | İçerik inceleme kuyruğu | Avatar, banner, icon, raporlanan görseller, bio, sosyal link |
| 8.15 | Güvenlik/abuse paneli | Spam, çoklu hesap, invite abuse, fake verification |
| 8.16 | Premium/ödeme yönetimi | Aktif abonelik, başarısız ödeme, iade, fraud |
| 8.17 | Dashboard KPI genişletme | DAU, premium dönüşüm, verified sayıları, report hacmi, ödeme oranları |
| 8.18 | Internal notes | Kullanıcı/sunucu iç not sistemi |
| 8.19 | Feature flags/bakım modu | Emergency toggles, bakım modu |

### Faz 9 — Keşif + PWA + Sosyal Kimlik Genişletme ❌

| # | Görev | Açıklama |
|---|-------|----------|
| 9.1 | Sunucu keşif sayfası | Filtreleme, arama |
| 9.2 | PWA manifest + service worker | PWA altyapısı |
| 9.3 | Performans optimizasyonu | Lazy load, code splitting |
| 9.4 | SEO + meta tag'ler | Arama motoru optimizasyonu |
| 9.5 | Final test + hata düzeltmeleri | Son kontroller |
| 9.6 | Discovery ranking | Trending, popular, new, verified, official, creator, kategori bazlı |
| 9.7 | Discovery trust filters | Verified/official/creator/boosted filtresi, report threshold |
| 9.8 | Profile Card V2 | Aktif oyun, müzik, level/XP, sosyal link, verification badge, showcase, premium görünüm |
| 9.9 | Rich Presence genişletme | Oyun süresi, duo/party arama, müzik presence, custom activity, provider bağımsız |
| 9.10 | Social Links sistemi | Instagram, X, YouTube, Twitch, TikTok, Steam, Spotify, Website + SVG ikonlar |
| 9.11 | Public Profile | Paylaşılabilir URL (`/u/username`), verification badge, sosyal link, oyunlar, level, kozmetik |
| 9.12 | User Level/XP sistemi | XP progression (mesaj, ses, etkileşim), spam korumalı, level badge/progress bar |
| 9.13 | Server trust görünümü | Verified/official/creator server badge'leri |
| 9.14 | Public server card | Keşif kartı (cover, rozetler, kategori, aktif üye, güven sinyali, boost seviyesi) |
| 9.15 | PWA install UX | Install prompt, banner, mobil yönlendirme |
| 9.16 | Offline/fallback ekranları | Çevrimdışı UX |
| 9.17 | Monitoring/error tracking | Hata izleme altyapısı |
| 9.18 | Analytics/event tracking | Signup, premium, checkout, profile, discovery, verification, social link olayları |
| 9.19 | Final polish | Empty/loading states, skeleton, motion polish, accessibility |

---

## 10. Kodlama Kuralları

1. **Baştan başlama YOK** — mevcut kod üzerine inşa et
2. **Modüler yapı** — dosyalar ~150 satır max, büyüyen dosyalar bölünür
3. **Her adımda 0 TypeScript hatası** — adım atılmadan önce kontrol edilir
4. **Tek seferde bir faz** — bitirmeden diğerine geçme
5. **Feature-based organizasyon** — `features/`, `stores/`, `services/`, `hooks/` yapısı
6. **Import tutarlılığı** — `@vortex/types`, `@vortex/utils`, `@vortex/icons` workspace paketleri
7. **Backend modüler** — NestJS module/controller/service üçlüsü
8. **Prisma schema tek dosya** — `apps/api/prisma/schema.prisma`
9. **SQL migration ertelenmiş** — "fazları bitirelim sonra tüm tabloyu ekleyelim"
10. **Circular dependency çözümü** — `@Inject(forwardRef(() => Service))` kullanımı

---

## 11. Tasarım Kuralları

1. **SVG ikon kullanımı** — emoji ikon kullanılmaz, `@vortex/icons` veya `lucide-react`
2. **Premium renkler** — gold, silver, diamond, aurora (Tailwind config'de tanımlı)
3. **Glass card efekti** — `glass-card` utility sınıfı (backdrop-blur + border)
4. **Animasyonlar** — framer-motion ile tutarlı easing ve süre
5. **Karanlık tema öncelikli** — tüm UI dark mode baz alınarak tasarlanır
6. **Tailwind utility-first** — inline style yerine Tailwind sınıfları
7. **Radix UI primitifleri** — erişilebilir dialog, dropdown, tooltip, switch
8. **Responsive değil** — desktop-first tasarım (PWA Faz 9'da işlenecek)

---

## 12. Ortam Yapılandırması

### Backend Değişkenler (`apps/api/.env`)
```
# Genel
NODE_ENV=development
PORT=3001
CORS_ORIGINS=http://localhost:3000
API_URL=http://localhost:3001
WEB_URL=http://localhost:3000

# JWT
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...

# Veritabanı
DATABASE_URL=postgresql://...@supabase

# Supabase
SUPABASE_URL=https://...supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PLUS_MONTHLY_PRICE_ID=price_...
STRIPE_PLUS_YEARLY_PRICE_ID=price_...
STRIPE_ULTRA_MONTHLY_PRICE_ID=price_...
STRIPE_ULTRA_YEARLY_PRICE_ID=price_...

# Storage (S3 veya Supabase)
STORAGE_ENDPOINT=...
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...
STORAGE_BUCKET=vortex
STORAGE_PUBLIC_URL=...

# SMTP
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=Vortex <noreply@vortex.app>

# VAPID (Push)
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...

# Redis
REDIS_URL=redis://...
```

### Frontend Değişkenler (`apps/web/.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PLUS_MONTHLY_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_PLUS_YEARLY_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_ULTRA_MONTHLY_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_ULTRA_YEARLY_PRICE_ID=price_...
```

---

## 13. API Endpoint Haritası

### Auth (`/api/v1/auth/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| POST | /register | Kayıt |
| POST | /login | Giriş |
| POST | /refresh | Token yenileme |
| POST | /logout | Çıkış |
| POST | /verify-email | E-posta doğrulama |
| POST | /forgot-password | Şifre sıfırlama isteği |
| POST | /reset-password | Şifre sıfırlama |
| POST | /supabase/sync | Supabase kullanıcı senkronizasyonu |
| POST | /2fa/setup | 2FA kurulumu |
| POST | /2fa/verify | 2FA doğrulama |
| DELETE | /2fa | 2FA kaldırma |

### Users (`/api/v1/users/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | /@me | Mevcut kullanıcı bilgisi |
| PATCH | /@me | Profil güncelleme |
| GET | /@me/sessions | Aktif oturumlar |
| DELETE | /@me/sessions/:id | Oturum sonlandırma |
| PATCH | /@me/password | Şifre değiştirme |
| GET | /@me/showcase | Showcase verisi |
| PATCH | /@me/showcase | Showcase güncelleme |
| GET | /:id/profile | Public profil |

### Premium (`/api/v1/premium/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | /subscription | Mevcut abonelik |
| POST | /checkout | Stripe checkout oturumu |
| POST | /portal | Stripe müşteri portalı |
| POST | /webhook | Stripe webhook handler |
| GET | /products | Ürün listesi |
| POST | /products/sync | Stripe→DB ürün senkronizasyonu |
| GET | /entitlements | Kullanıcı yetkilendirmeleri |
| GET | /entitlements/check/:key | Tek yetkilendirme kontrolü |
| GET | /boosts/active | Kullanıcı boost'ları |
| GET | /servers/:serverId/boosts | Sunucu boost'ları |
| POST | /boosts/purchase | Boost paketi satın alma |
| GET | /billing-history | Fatura geçmişi |
| GET | /webhook-events | Webhook event listesi |
| POST | /webhook-events/:id/retry | Webhook event yeniden işleme |

### Cosmetics (`/api/v1/cosmetics/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | /catalog | Mağaza kataloğu |
| GET | /my-entitlements | Sahip olunan kozmetikler |
| GET | /active | Aktif kozmetikler |
| PATCH | /active | Aktif kozmetik değiştirme |
| POST | /:cosmeticId/purchase | Kozmetik satın alma |

### Notifications (`/api/v1/notifications/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | / | Bildirim listesi |
| GET | /unread-count | Okunmamış sayısı |
| PATCH | /:id/read | Okundu işaretle |
| PATCH | /read-all | Tümünü okundu işaretle |
| DELETE | /:id | Bildirim sil |
| DELETE | / | Tüm bildirimleri sil |

### Friends (`/api/v1/friends/`)
| Yöntem | Yol | Açıklama |
|--------|-----|----------|
| GET | / | Arkadaş listesi |
| POST | /request | Arkadaşlık isteği gönder |
| GET | /requests | Bekleyen istekler |
| POST | /requests/:id/accept | İstek kabul |
| POST | /requests/:id/decline | İstek reddet |
| DELETE | /:id | Arkadaşlıktan çıkar |
| POST | /block/:id | Engelle |
| DELETE | /block/:id | Engeli kaldır |
| GET | /blocked | Engellenenler listesi |

### Servers, Channels, Messages, DM
> Standart CRUD endpoint'leri (oluşturma, listeleme, güncelleme, silme, üye yönetimi, davet, ban/kick)

---

## 14. İstatistikler

| Kategori | Sayı |
|----------|------|
| Prisma Modelleri | 46 |
| Toplam Model Alanı | ~350+ |
| API Modülleri (NestJS) | 16 |
| Frontend Feature Klasörleri | 9 |
| Frontend Servisleri | 10 |
| Zustand Store'ları | 9 |
| Custom Hook'lar | 7 |
| React Bileşenleri | 50+ |
| NestJS Controller'lar | 16 |
| NestJS Service'ler | 16+ |
| SVG İkonlar | 70+ |
| Tip Tanımları | 26+ |
| Enumlar | 13 |
| Workspace Paketleri | 3 |

---

## 15. Mevcut Durum Özeti

| Alan | Durum |
|------|-------|
| Son tamamlanan faz | Faz 7 (Premium + Stripe + Kimlik Genişlemesi) ✅ |
| Sıradaki faz | Faz 8 (Admin Panel + Moderasyon + Verification) |
| TypeScript hata sayısı | 0 |
| Backend çalışıyor mu? | NestJS @ localhost:3001 |
| Frontend çalışıyor mu? | Next.js @ localhost:3000 |
| Veritabanı | PostgreSQL (Supabase) |
| Ödeme sistemi | Stripe (abonelik + tek seferlik + webhook) |
| Auth | Supabase Auth (hibrit, legacy JWT fallback) |

---

## 16. AI Asistanı İçin Talimatlar

Bu projeye devam edecek AI asistanları için kurallar:

1. **Bu dosyayı oku** — yeni sohbet açıldığında ilk bu dosyayı oku
2. **NEXT_TASK.md'yi kontrol et** — sıradaki görevi öğrenmek için
3. **CHANGELOG.md'yi güncelle** — her tamamlanan adımdan sonra
4. **PROGRESS.md'yi güncelle** — her faz/adım tamamlandığında checkbox işaretle
5. **Mevcut kodu oku, sonra yaz** — dosya oluşturmadan/düzenlemeden önce mevcut kodu anla
6. **0 TypeScript hatası** — her adım sonrasında kontrol et
7. **Modüler kal** — dosya 150 satırı geçerse böl
8. **Feature-based organizasyona uy** — doğru klasöre dosyaları koy
9. **Verification ≠ Premium** — bu kuralı asla ihlal etme
10. **Baştan başlama** — mevcut kod üzerine inşa et, asla silme/yeniden yazma
11. **Hayali özellik ekleme** — sadece mevcut iş planındaki görevleri uygula
12. **Import'ları kontrol et** — `@vortex/types`, `@vortex/icons` paketlerini doğru kullan

---

## 17. Önemli Notlar

- **Faza 5.7 Audit Log** sekmesi → Faz 8.4'teki gerçek audit log backend'ini kullanacak (ayrı backend yazılmayacak)
- **`lucide-react` hala kurulu** — `@vortex/icons` ile birlikte, kademeli geçiş yapılıyor
- **SQL migration ertelenmiş** — Prisma schema güncel ama migration dosyası fazlar bitince toplu yapılacak
- **Mevcut foundation'lar korunuyor:**
  - Faz 2 activity altyapısı → Faz 9'da genişletilecek
  - Faz 3 badge/frame/tag altyapısı → Faz 8'de verification badge, Faz 9'da showcase
  - Faz 4 kozmetik mağaza → Faz 7'de one-time purchase genişletildi ✅
- **Ödeme modeli:** Vortex Plus (temel premium) + Vortex Ultra (tam premium). Monthly + Yearly seçenekleri.
