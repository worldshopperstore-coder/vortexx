# VORTEX — Sıradaki Görev

> **Son Güncelleme:** 26 Mart 2026  
> **Aktif Faz:** Faz 8 — Admin Panel + Moderasyon + Verification Sistemi  
> **Durum:** 8.1–8.10 tamamlandı. 8.11'e geçiliyor.

---

## Aktif Faz: Faz 8

### Faz Amacı
Admin paneli gerçek operasyon paneli olacak. Verification sistemi, mavi tik / onaylı sunucu sistemi ve güven yapısı buradan yönetilecek. Moderation araçları, report queue, abuse takibi ve premium yönetimi bu fazda inşa edilecek.

### Faz 8 Bitiş Hedefi
Admin paneli gerçek operasyon paneli olsun. Verification sistemi, güven rozet yönetimi ve moderasyon akışları buradan yönetilsin.

---

## Tamamlanan Görev: 8.4 Audit Log Sistemi ✅

### Yapılanlar

- [x] Backend: `audit-log.service.ts` — createAuditLog, getAuditLogs (sayfalı, filtre: sunucu, aktör, aksiyon tipi)
- [x] Backend: `audit-log.controller.ts` — GET /admin/audit-logs (sayfalı, filtre)
- [x] Frontend: `features/admin/AdminAuditLog.tsx` — audit log tablosu + filtreler
- [x] Route: `/admin/audit-logs` sayfası
- [x] Dashboard navigasyonuna Audit Log linki ekleme
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Tamamlanan Görev: 8.5 İçerik Moderasyon Araçları ✅

### Yapılanlar

- [x] Backend: `content-moderation.service.ts` — searchMessages, deleteMessage, bulkDeleteMessages, purgeUserMessages
- [x] Backend: `content-moderation.controller.ts` — GET/DELETE /admin/content/messages, POST bulk-delete, POST purge-user
- [x] Frontend: `AdminContentModeration.tsx` — mesaj arama/filtreleme, tekil/toplu silme, checkbox seçim
- [x] Route: `/admin/content` sayfası
- [x] Dashboard navigasyonuna İçerik linki ekleme
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Tamamlanan Görev: 8.6 Admin Role/Permission Sistemi ✅

### Yapılanlar

- [x] Backend: `AdminRole` enum genişletildi (FINANCE, CONTENT_REVIEWER, TRUST_SAFETY)
- [x] Backend: `AdminPermission` enum — 11 granüler yetki tanımı
- [x] Backend: `ADMIN_ROLE_PERMISSIONS` — rol→yetki matris haritası
- [x] Backend: `permissions.decorator.ts` — `@RequirePermissions()` dekoratörü
- [x] Backend: `permission.guard.ts` — `PermissionGuard` (rol bazlı yetki kontrolü)
- [x] Backend: Tüm admin controller'lara PermissionGuard + RequirePermissions uygulandı
- [x] Backend: `validRoles` dizisi 7 rol ile güncellendi
- [x] Frontend: `use-admin-permissions.ts` — hasPermission, hasAny, hasAll hook'u
- [x] Frontend: `AdminRoles.tsx` — Rol kartları + Permission Matrix tablosu + detay paneli
- [x] Route: `/admin/roles` sayfası
- [x] Dashboard navigasyonuna Roller linki ekleme
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Tamamlanan Görev: 8.7 Report Queue Sistemi ✅

### Yapılanlar

- [x] Prisma: Report modeline `priority`, `assignedToId`, `assignedAt`, `notes`, `updatedAt` alanları eklendi
- [x] Prisma: `assignedTo` ilişkisi (User → reportAssignee) ve index'ler eklendi
- [x] Backend: `report-queue.service.ts` — getQueue (filtre, sıralama, sayfalama), getQueueStats, assignReport, unassignReport, updatePriority, resolveReport, updateNotes, getReportDetail, getTimedOutReports, getStaffMembers
- [x] Backend: `report-queue.controller.ts` — GET queue/stats/staff/timed-out/:id, PATCH assign/unassign/priority/resolve/notes
- [x] Backend: AdminModule'e ReportQueueController + ReportQueueService kayıtlandı
- [x] Frontend: `admin.service.ts` — 10 yeni report queue metodu eklendi
- [x] Frontend: `AdminReportQueue.tsx` — istatistik kartları, filtreler, kuyruk tablosu, öncelik değiştirme, atama dropdown, detay modal, not ekleme, çözme/reddetme
- [x] Route: `/admin/report-queue` sayfası
- [x] Dashboard navigasyonuna "Rapor Kuyruğu" linki eklendi
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Sıradaki Görev: 8.8 Moderation Actions ✅

### Görev Açıklaması
Moderasyonel işlemler sistemi: warn, mute, timeout, suspend, ban. Kullanıcılara moderasyon aksiyonu uygulamak.

### Yapılanlar

- [x] Prisma: `ModerationAction` modeli (14 alan: targetId, actorId, type, reason, duration, expiresAt, isActive, revokedAt, revokedById, revokeReason, reportId, notes, createdAt)
- [x] Prisma: `ModerationActionType` enum oluşturuldu, User ilişkileri (modTarget, modActor) eklendi
- [x] `@vortex/types`: `ModerationActionType` enum + `MODERATION_ACTION_LABELS` Türkçe etiket haritası
- [x] Backend: `moderation-action.service.ts` — createAction (rol hiyerarşi kontrolü, süre/kalıcı, yan etkiler: SUSPEND/BAN → isDisabled), revokeAction (geri alma + tersine yan etki), getActions (filtre, sayfalama), getUserActions, getStats
- [x] Backend: `moderation-action.controller.ts` — POST actions, PATCH :id/revoke, GET actions, GET users/:userId/actions, GET stats (MANAGE_USERS yetkisi)
- [x] Backend: AdminModule'e ModerationActionController + ModerationActionService kayıtlandı
- [x] Frontend: `admin.service.ts` — createModerationAction, revokeModerationAction, getModerationActions, getUserModerationActions, getModerationStats
- [x] Frontend: `AdminModeration.tsx` — 7 istatistik kartı, yeni aksiyon formu (kullanıcı ID, tip, süre, sebep, notlar), aksiyon tablosu (tip/hedef/uygulayan/sebep/süre/tarih/durum/işlem), filtreler (tip, aktif/iptal), sayfalama, iptal modalı
- [x] Route: `/admin/moderation` sayfası
- [x] Dashboard navigasyonuna "Moderasyon" linki eklendi
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Tamamlanan Görev: 8.9 Moderation Action History ✅

### Yapılanlar

- [x] Backend: `getActions` genişletildi — search (reason/notes), dateFrom/dateTo tarih aralığı filtreleri
- [x] Backend: `getUserHistory(userId)` — kullanıcıya özel tam geçmiş + tip bazlı özet (active/revoked/byType)
- [x] Backend: `getActionDetail(actionId)` — tekil aksiyon detayı (target/actor bilgileri dahil)
- [x] Controller: GET users/:userId/history, GET actions/:id yeni endpointler
- [x] Frontend: `getUserModerationHistory`, `getModerationActionDetail` servis metotları
- [x] Frontend: `AdminModerationHistory.tsx` — timeline görünümü, arama, tarih aralığı, tip/durum filtreleri, detay modalı, iptal modalı
- [x] Frontend: `AdminUserDetail.tsx` — Moderasyon Geçmişi bölümü eklendi (tip özeti rozetleri, aksiyon kartları, scrollable list)
- [x] Route: `/admin/moderation-history` sayfası
- [x] Dashboard navigasyonuna "Mod Geçmişi" linki eklendi
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Tamamlanan Görev: 8.10 Appeal/İtiraz Sistemi ✅

### Yapılanlar

- [x] Prisma: `Appeal` modeli (11 alan: userId, moderationActionId, status, reason, userStatement, reviewedAt, reviewedById, reviewNotes, createdAt, updatedAt) + User ilişkileri (appealUser, appealReviewer) + ModerationAction ilişkisi
- [x] `@vortex/types`: `AppealStatus` enum (PENDING/APPROVED/DENIED/WITHDRAWN) + `APPEAL_STATUS_LABELS` Türkçe etiketler
- [x] Backend: `appeal.service.ts` — createAppeal (yetki kontrolü, çift itiraz engeli), reviewAppeal (onayla/reddet + otomatik aksiyon iptal), withdrawAppeal, getAppeals (filtre, sayfalama), getAppealDetail, getStats
- [x] Backend: `appeal.controller.ts` — GET appeals/stats/:id, PATCH :id/review (MANAGE_USERS yetkisi)
- [x] Backend: AdminModule'e AppealController + AppealService kayıtlandı
- [x] Frontend: `admin.service.ts` — getAppeals, getAppealStats, getAppealDetail, reviewAppeal
- [x] Frontend: `AdminAppeals.tsx` — 5 istatistik kartı, durum filtresi, itiraz tablosu (durum/kullanıcı/aksiyon/sebep/tarih/inceleyen), detay modalı (ilişkili aksiyon bilgisi, inceleme formu onayla/reddet), sayfalama
- [x] Route: `/admin/appeals` sayfası
- [x] Dashboard navigasyonuna "İtirazlar" linki eklendi
- [x] Tip hata kontrolü — 0 TypeScript hatası

---

## Sıradaki Görev: 8.11 Verification Request Sistemi

| # | Görev | Durum |
|---|-------|-------|
| 8.1 | Admin dashboard (istatistikler) | ✅ Tamamlandı |
| 8.2 | Kullanıcı yönetimi | ✅ Tamamlandı |
| 8.3 | Sunucu yönetimi + raporlar | ✅ Tamamlandı |
| 8.4 | Audit log sistemi | ✅ Tamamlandı |

| 8.5 | İçerik moderasyon araçları | ✅ Tamamlandı |
| 8.6 | Admin role/permission sistemi | ✅ Tamamlandı |
| 8.7 | Report queue sistemi | ✅ Tamamlandı |
| 8.8 | Moderation actions (warn, mute, timeout, suspend, ban) | ✅ Tamamlandı |
| 8.9 | Moderation action history | ✅ Tamamlandı |
| 8.10 | Appeal/itiraz sistemi | ✅ Tamamlandı |
| 8.11 | Verification request sistemi | ⬜ |
| 8.12 | Verification badge yönetimi | ⬜ |
| 8.13 | Social link moderation | ⬜ |
| 8.14 | İçerik inceleme kuyruğu | ⬜ |
| 8.15 | Güvenlik/abuse paneli | ⬜ |
| 8.16 | Premium/ödeme yönetimi admin tarafı | ⬜ |
| 8.17 | Dashboard KPI genişletme | ⬜ |
| 8.18 | Internal notes | ⬜ |
| 8.19 | Feature flags/bakım modu | ⬜ |

---

## Kurallar ve Kısıtlamalar

1. **Verification ≠ Premium** — Verified badge satılamaz. Premium abonelik doğrulama sağlamaz.
2. **Mevcut altyapı üzerine inşa** — `admin.module.ts` zaten placeholder olarak mevcut.
3. **AuditLog modeli mevcut** — Prisma schema'da 9 alanlı AuditLog modeli hazır.
4. **Report modeli mevcut** — Prisma schema'da 8 alanlı Report modeli hazır.
5. **BadgeRow (Faz 3) genişletilecek** — Verification badge'leri 8.12'de BadgeRow'a eklenecek.
6. **Faza 5.7 Audit Log sekmesi** — 8.4'teki backend bittikten sonra frontend sekmesi yazılacak.
7. **Modüler yapı** — her dosya ~150 satır max.
8. **0 TypeScript hatası** — her adım sonrası kontrol.
9. **Admin role sistemi** — Super Admin, Moderator, Support, Finance, Content Reviewer, Trust & Safety.

---

## Faz 8 Sonrası

Faz 8 tamamlandıktan sonra **Faz 9** başlayacak:

**Faz 9 — Keşif + PWA + Sosyal Kimlik Genişletme + Son Dokunuşlar**
- Sunucu keşif sayfası + discovery ranking + trust filters
- Profile Card V2 (aktif oyun, müzik, level/XP, sosyal linkler, verification badge)
- Rich Presence genişletme (oyun süresi, müzik, custom activity)
- Social Links sistemi (Instagram, X, YouTube, Twitch, TikTok, Steam, Spotify, Website)
- Public Profile (/u/username)
- User Level/XP sistemi
- Server trust görünümü + public server card
- PWA (manifest, service worker, install UX, offline)
- Performans, SEO, monitoring, analytics
- Final polish (empty states, loading, skeleton, motion, accessibility)

---

## Referans Dosyalar

| Dosya | Açıklama |
|-------|----------|
| `VORTEX_MASTER_DOC.md` | Tam proje dokümantasyonu |
| `CHANGELOG.md` | Değişiklik günlüğü |
| `PROGRESS.md` | Faz ilerleme takibi (checkbox) |
| `apps/api/prisma/schema.prisma` | Veritabanı şeması (46 model) |
| `packages/types/src/index.ts` | Paylaşılan tipler |
| `apps/api/src/modules/admin/admin.module.ts` | Admin modülü (placeholder) |

---

## Hızlı Başlangıç (AI Asistanı İçin)

1. Bu dosyayı oku → sıradaki görevi anla
2. `VORTEX_MASTER_DOC.md` oku → proje bağlamını anla
3. İlgili mevcut dosyaları oku → `admin.module.ts`, `schema.prisma` (AuditLog, Report modelleri)
4. Görevi uygula → kontrol listesini takip et
5. 0 TypeScript hatası doğrula
6. `CHANGELOG.md` güncelle → yapılan değişiklikleri kaydet
7. `PROGRESS.md` güncelle → checkbox işaretle
8. Bu dosyayı güncelle → sıradaki görevi yaz (8.2)
