# VORTEX — Siradaki Gorev

> **Son Guncelleme:** 26 Mart 2026
> **Aktif Faz:** Faz 1 — Admin Panel
> **Durum:** 1.1–1.10 tamamlandi. 1.11'e geciliyor.

---

## Aktif Faz: Faz 1 — Admin Paneli

### Faz Amaci
Admin paneli gercek operasyon paneli olacak. Verification sistemi, mavi tik / onayli sunucu sistemi ve guven yapisi buradan yonetilecek. Moderation araclari, report queue, abuse takibi ve premium yonetimi bu fazda insa edilecek.

---

## Tamamlanan Gorevler (1.1–1.10)

| # | Gorev | Durum |
|---|-------|-------|
| 1.1 | Admin dashboard (istatistikler) | Tamamlandi |
| 1.2 | Kullanici yonetimi | Tamamlandi |
| 1.3 | Sunucu yonetimi + raporlar | Tamamlandi |
| 1.4 | Audit log sistemi | Tamamlandi |
| 1.5 | Icerik moderasyon araclari | Tamamlandi |
| 1.6 | Admin role/permission sistemi | Tamamlandi |
| 1.7 | Report queue sistemi | Tamamlandi |
| 1.8 | Moderation actions (warn, mute, timeout, suspend, ban) | Tamamlandi |
| 1.9 | Moderation action history | Tamamlandi |
| 1.10 | Appeal/itiraz sistemi | Tamamlandi |

---

## Siradaki Gorev: 1.11 — Verification Request Sistemi

### Gorev Aciklamasi
Kullanici ve sunucularin dogrulama basvurusu yapabilecegi, adminlerin bu basvurulari inceleyip onay/red verebilecegi sistem.

### Verification Turleri
- Verified User — kullanici dogrulama
- Verified Server — sunucu dogrulama
- Creator — icerik uretici dogrulama
- Official — resmi kurum/organizasyon
- Partner — partner programi (gelecek)

### Yapilacak Alt Isler

**1.11.a — Prisma model ve tipler**
- VerificationRequest modeli (id, userId, serverId?, type, status, reason, evidence, reviewedById, reviewNotes, reviewedAt, createdAt, updatedAt)
- VerificationRequestStatus enum (PENDING, APPROVED, DENIED, WITHDRAWN)
- VerificationRequestType enum (USER, SERVER, CREATOR, OFFICIAL)
- @vortex/types'a enum ve label eklemeleri

**1.11.b — Backend service**
- verification-request.service.ts
  - createRequest (yetki kontrolu, cift basvuru engeli)
  - reviewRequest (onayla/reddet + badge atama)
  - withdrawRequest
  - getRequests (filtre: status, type, sayfali)
  - getRequestDetail
  - getStats (pending, approved, denied sayilari)

**1.11.c — Backend controller**
- verification-request.controller.ts
  - POST /admin/verification-requests — yeni basvuru
  - GET /admin/verification-requests — liste (filtre, sayfalama)
  - GET /admin/verification-requests/stats — istatistikler
  - GET /admin/verification-requests/:id — detay
  - PATCH /admin/verification-requests/:id/review — onayla/reddet
  - PATCH /admin/verification-requests/:id/withdraw — geri cek
  - MANAGE_USERS permission gerekli

**1.11.d — Frontend servis ve UI**
- admin.service.ts — yeni verification request metodlari
- AdminVerificationRequests.tsx
  - Istatistik kartlari (bekleyen, onaylanan, reddedilen)
  - Filtreler (tur, durum)
  - Basvuru tablosu (kullanici/sunucu, tur, durum, tarih, inceleyen)
  - Detay modali (basvuru bilgileri, kanit, inceleme formu onayla/reddet)
  - Sayfalama
- Route: /admin/verification sayfasi
- Dashboard'a "Dogrulama" navigasyon linki

**1.11.e — Stabilizasyon ve test**
- TypeScript hatasi 0
- Lint hatasi 0
- Route aciliyor
- Temel akis calisiyor

### Dokunulmamasi Gereken Yerler
- Mevcut admin modulleri (1.1–1.10)
- Premium/Stripe sistemi
- Frontend auth akisi
- Mevcut BadgeRow/PremiumBadge (1.12'de genisletilecek)

### Bu Gorev Bitince Siradaki
1.12 — Verification Badge Yonetimi

---

## Kalan Gorevler (1.12–1.19)

| # | Gorev | Durum |
|---|-------|-------|
| 1.11 | Verification request sistemi | Siradaki |
| 1.12 | Verification badge yonetimi | Bekliyor |
| 1.13 | Social link moderation | Bekliyor |
| 1.14 | Icerik inceleme kuyrugu | Bekliyor |
| 1.15 | Guvenlik/abuse paneli | Bekliyor |
| 1.16 | Premium/odeme yonetimi (admin) | Bekliyor |
| 1.17 | Dashboard KPI genisletme | Bekliyor |
| 1.18 | Internal notes | Bekliyor |
| 1.19 | Feature flags / bakim modu | Bekliyor |

---

## Faz 1 Sonrasi

Faz 1 tamamlandiktan sonra **Faz 2** baslayacak:

**Faz 2 — Kullanici Sistemi ve Profil Yapisi**
- Kayit/giris sistemi iyilestirme
- Profil sistemi genisletme
- Premium profil ogeleri
- Sosyal linkler
- Verification ve rozetler
- Public profile

---

## Kurallar

1. Verification ≠ Premium — dogrulama admin onayli, premium satilir
2. Mevcut altyapi uzerine insa — bastan baslama yok
3. Moduler yapi — dosyalar ~150 satir max
4. 0 TypeScript hatasi — her adim sonrasi kontrol
5. ID formati: CUID (UUID degil)
6. Response: Backend { data: payload } wrapper, frontend auto-unwrap interceptor
7. Alt gorev disiplini — bir alt gorev green olmadan digerine gecilmez

---

## Referans Dosyalar

| Dosya | Aciklama |
|-------|----------|
| VORTEX_MASTER_DOC.md | Ana referans dokumani |
| PROGRESS.md | Faz faz ilerleme takibi |
| CHANGELOG.md | Degisiklik gunlugu |
| BUGFIX_REPORT.md | Hata duzeltme gecmisi |
