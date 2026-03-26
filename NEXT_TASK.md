# VORTEX — Siradaki Gorev

> **Son Guncelleme:** 26 Mart 2026
> **Aktif Faz:** Faz 1 — Admin Panel
> **Durum:** 1.1–1.15 tamamlandi. 1.16'ya geciliyor.

---

## Aktif Faz: Faz 1 — Admin Paneli

### Faz Amaci
Admin paneli gercek operasyon paneli olacak. Verification sistemi, mavi tik / onayli sunucu sistemi ve guven yapisi buradan yonetilecek. Moderation araclari, report queue, abuse takibi ve premium yonetimi bu fazda insa edilecek.

---

## Tamamlanan Gorevler (1.1–1.15)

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
| 1.11 | Verification request sistemi | Tamamlandi |
| 1.12 | Verification badge yonetimi | Tamamlandi |
| 1.13 | Social link moderation | Tamamlandi |
| 1.14 | Icerik inceleme kuyrugu | Tamamlandi |
| 1.15 | Guvenlik/abuse paneli | Tamamlandi |

---

## Siradaki Gorev: 1.16 — Premium/Odeme Yonetimi (Admin)

### Gorev Aciklamasi
Admin panelinden premium abonelikleri, odemeleri, iadeleri ve fraud durumlarini yonetebilecek arayuz ve backend servisleri.

### Yapilacak Alt Isler

**1.16.a — Backend service**
- premium-admin.service.ts (veya admin.service.ts'e ek)
  - getSubscriptions (filtre: aktif, iptal, basarisiz)
  - getSubscriptionDetail
  - getPaymentHistory
  - getStats (aktif abone, gelir, churn, basarisiz odeme)
  - cancelSubscription (admin zorunlu iptal)
  - refundPayment (iade islemi)
  - flagFraud (fraud isaretleme)

**1.16.b — Backend controller**
- premium-admin.controller.ts (veya admin.controller.ts'e ek endpoint'ler)
  - GET /admin/premium/subscriptions — liste (filtre, sayfalama)
  - GET /admin/premium/subscriptions/stats — istatistikler
  - GET /admin/premium/subscriptions/:id — detay
  - PATCH /admin/premium/subscriptions/:id/cancel — iptal
  - POST /admin/premium/refund — iade
  - POST /admin/premium/flag-fraud — fraud isaretle
  - MANAGE_BILLING permission gerekli

**1.16.c — Frontend servis ve UI**
- admin.service.ts — yeni premium admin metodlari
- AdminPremiumManagement.tsx
  - Istatistik kartlari (aktif abone, gelir, churn, basarisiz)
  - Filtreler (durum, plan tipi)
  - Abonelik tablosu (kullanici, plan, durum, baslangic, bitis)
  - Detay modali (odeme gecmisi, iade, iptal, fraud isaretle)
  - Sayfalama
- Route: /admin/premium sayfasi
- Dashboard'a "Premium" navigasyon linki

**1.16.d — Stabilizasyon ve test**
- TypeScript hatasi 0
- Lint hatasi 0
- Route aciliyor
- Temel akis calisiyor

### Dokunulmamasi Gereken Yerler
- Mevcut admin modulleri (1.1–1.15)
- Frontend auth akisi
- Mevcut Stripe webhook akisi (sadece admin okuma/aksiyon ekleniyor)

### Bu Gorev Bitince Siradaki
1.17 — Dashboard KPI Genisletme

---

## Kalan Gorevler (1.16–1.19)

| # | Gorev | Durum |
|---|-------|-------|
| 1.16 | Premium/odeme yonetimi (admin) | Siradaki |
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
