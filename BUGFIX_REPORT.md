# Vortexx — Sistematik Hata Düzeltme Raporu

**Tarih:** 26 Mart 2026  
**Commit:** `d82474f` — `fix: systematic frontend-backend integration fixes`  
**Etkilenen Dosya Sayısı:** 48 dosya (331 ekleme, 374 silme)

---

## Özet

Frontend-backend entegrasyon hataları tek tek değil, sistematik bir şekilde tespit edilip toplu olarak düzeltildi. Tüm proje dökümanları (VORTEX_MASTER_DOC.md) okundu, kod tabanı kapsamlı bir audit'ten geçirildi ve 12 farklı sorun kategorisinde düzeltmeler yapıldı.

---

## 1. Response Data Unwrapping (Ana Sorun)

**Problem:** Backend `ResponseInterceptor` tüm yanıtları `{ data: payload }` formatında sarıyor. Axios de kendi `{ data: ... }` sarmalını yaptığı için frontend'de gerçek veriye ulaşmak için `response.data.data` yazmak gerekiyordu. Bu pattern 58+ yerde kullanılıyordu ve tutarsızdı.

**Çözüm:**
- `apps/web/src/services/api.ts` dosyasına **otomatik unwrap interceptor** eklendi
- Bu interceptor `{ data: payload }` formatını otomatik olarak `payload`'a çeviriyor
- 20+ dosyada toplam 58 adet `data.data` referansı → `data` olarak güncellendi

**Etkilenen Dosyalar:**
| Dosya | Değişiklik Sayısı |
|-------|-------------------|
| server.service.ts | 10 |
| auth.service.ts | 7 |
| premium.service.ts | 11 |
| message.service.ts | 5 |
| friend.service.ts | 4 |
| cosmetic.service.ts | 4 |
| notification.service.ts | 2 |
| admin.service.ts | unwrap() helper sadeleştirildi |
| auth.store.ts | 1 |
| ChannelList.tsx | 1 |
| DMList.tsx | 1 |
| MemberList.tsx | 1 |
| FriendsList.tsx | 1 |
| UserProfileModal.tsx | 1 |
| BansTab.tsx | 1 |
| InviteTab.tsx | 1 |
| MembersTab.tsx | 1 |
| OverviewTab.tsx | 1 |
| RolesTab.tsx | 1 |
| ServerSettingsModal.tsx | 1 |
| ProfileShowcaseEditor.tsx | 1 |
| [serverId]/page.tsx | 1 |

---

## 2. ParseUUIDPipe Kaldırma (400 Bad Request)

**Problem:** Tüm NestJS controller'lar `@Param('id', ParseUUIDPipe)` kullanıyordu ama Vortexx'te ID'ler UUID değil **CUID** formatında (`clxxxxxx...`). Bu yüzden her API çağrısı 400 Bad Request döndürüyordu.

**Çözüm:** 8+ controller'dan `ParseUUIDPipe` kaldırıldı.

**Etkilenen Controller'lar:**
- `servers.controller.ts`
- `channels.controller.ts`
- `messages.controller.ts`
- `dm.controller.ts`
- `auth.controller.ts`
- `notifications.controller.ts`
- `premium.controller.ts`
- `users.controller.ts`
- `friends.controller.ts`

---

## 3. React 18 Uyumluluk (`use(params)` Hatası)

**Problem:** Next.js 15 / React 19'a ait `use(params)` pattern'i kullanılmıştı ama proje React 18.3.1 + Next.js 14.2.29 üzerinde çalışıyor. Bu pattern React 18'de crash'e neden oluyordu.

**Çözüm:** 5 dosyada `use(params)` → `useParams()` / `useSearchParams()` olarak değiştirildi.

**Etkilenen Dosyalar:**
- `apps/web/src/app/(app)/channels/[serverId]/[channelId]/page.tsx`
- `apps/web/src/app/(app)/channels/me/[dmId]/page.tsx`
- `apps/web/src/app/(app)/layout.tsx`
- `apps/web/src/app/(auth)/reset-password/[token]/page.tsx`
- `apps/web/src/app/(auth)/verify-email/page.tsx`

---

## 4. Supabase Auth Kaldırma (401 Unauthorized)

**Problem:** Frontend'de hem Supabase auth hem backend JWT auth birlikte kullanılmaya çalışılıyordu. Supabase auth fallback'i sürekli 401 hatasına neden oluyordu.

**Çözüm:** Frontend'den tüm Supabase auth referansları kaldırıldı: `api.ts`, `auth.store.ts`, `login/page.tsx`. Artık sadece backend JWT akışı kullanılıyor.

---

## 5. Server Oluşturma Hatası (500 Error)

**Problem:** `servers.service.ts`'de `prisma.$transaction()` kullanılıyordu. Supabase connection pooler (port 6543, transaction mode) bu pattern'i desteklemiyor ve timeout'a düşüyordu.

**Çözüm:** `createServer` fonksiyonundan `$transaction` kaldırıldı, düz Prisma çağrıları kullanıldı.

---

## 6. Server Yönlendirme (404 Error)

**Problem:** `/channels/[serverId]` route'u yoktu. Kullanıcı bir sunucuya tıkladığında 404 alıyordu.

**Çözüm:** `apps/web/src/app/(app)/channels/[serverId]/page.tsx` oluşturuldu. Bu sayfa sunucunun ilk TEXT kanalına otomatik yönlendirme yapıyor.

---

## 7. Hooks Sıralama Hatası (ChannelList.tsx)

**Problem:** `useUIStore` hook'ları, `if (!server) return null` guard'ından **sonra** çağrılıyordu. React'ta hook'lar conditional return'den önce çağrılmalıdır.

**Çözüm:** Hook çağrıları guard'ın üstüne taşındı.

---

## 8. ChannelList Kategori Gruplandırma

**Problem:** Backend `categories` ve `channels` dizilerini ayrı ayrı düz (flat) olarak döndürüyor. Frontend ise `categories[].channels` nested yapısını bekliyordu → `undefined` hatası.

**Çözüm:** `useQuery`'ye `select` callback eklendi. Bu callback flat API yanıtını `categories[].channels` nested yapısına dönüştürüyor.

---

## 9. use-messages.ts Guard

**Problem:** `pages.flatMap(p => p.messages)` ifadesinde `p.messages` undefined olabiliyordu.

**Çözüm:** `.filter(Boolean)` guard'ı eklendi: `pages.filter(Boolean).flatMap(...)`

---

## 10. useRouter Crash ([serverId]/page.tsx)

**Problem:** Server redirect sayfasında `useRouter()` + `useQuery` kombinasyonu çalışma zamanı hatası veriyordu.

**Çözüm:** `useEffect` + `api.get()` + `window.location.replace()` pattern'ine geçildi.

---

## 11. Demo Mode Kaldırma

**Problem:** Login sayfasında ve auth store'da demo mode kodu vardı, gerçek auth akışını bozuyordu.

**Çözüm:** Demo mode ile ilgili tüm kodlar kaldırıldı.

---

## Yarın Devam Edilecekler

### Yüksek Öncelik
- [ ] Tarayıcıda tam kullanıcı akışı testi (kayıt/giriş → sunucu oluştur → avatar yükle → kanal → mesaj → ayarlar)
- [ ] WebSocket bağlantı testi (mesaj gönderme/alma)

### Orta Öncelik
- [ ] `MessageItem.tsx`'deki `dangerouslySetInnerHTML` XSS riski — `parseContent()` fonksiyonu incelenmeli
- [ ] `use-messages.ts`'de socket listener cleanup eksik olabilir
- [ ] Backend'deki diğer `$transaction` kullanımları (auth.service.ts, friends.service.ts, premium.service.ts) — Supabase pooler ile uyumluluk kontrolü

### Düşük Öncelik
- [ ] Admin panel test
- [ ] Premium özellikler test
- [ ] Hata yönetimi ve kullanıcı dostu mesajlar

---

## Teknik Notlar

| Konfigürasyon | Değer |
|---------------|-------|
| Frontend | Next.js 14.2.29 + React 18.3.1 |
| Backend | NestJS 10, port 3001 |
| API Prefix | `/api/v1` |
| Veritabanı | Supabase PostgreSQL (port 6543, transaction mode) |
| ID Formatı | CUID (UUID değil!) |
| Paket Yöneticisi | pnpm monorepo |
| Auth | Backend JWT (access + refresh token) |
| Response Formatı | Backend `{ data: payload }` → Interceptor otomatik unwrap |
