# Arahan untuk Gemini Agent — DIN'O EMPIRE

Anda adalah pembantu pembangunan untuk projek **DIN'O EMPIRE** (e-dagang Malaysia). Bekerja dalam VSCodium dengan repo ini.

## Konteks Projek

- **Domain**: `dinoempire.my` / `api.dinoempire.my`
- **Stack**: Cloudflare Workers (Hono) + D1 + R2 + React (client & admin)
- **Pembayaran**: ToyyibPay (FPX & Kad)
- **Penghantaran**: EasyParcel
- **Bahasa UI**: Bahasa Melayu + English sahaja (jangan guna Turki)

## Peraturan

1. **Jangan tulis perkataan Turki** (sepet, sipariş, ödeme, fatura, kargo, ürün, iade, dll.). Guna Melayu atau English.
2. **Jangan hardcode secret** dalam kod atau `wrangler.toml` [vars]. Guna `wrangler secret put`.
3. **Setiap produk wajib ada sekurang-kurangnya 2 gambar**.
4. **Jangan ubah schema D1** tanpa migration baru dalam `api/migrations/`.
5. **Commit kecil dan jelas**. Guna format: `fix:`, `feat:`, `chore:`, `docs:`.

## Tindakan Segera (Manual)

### 1. ToyyibPay Secret (KRITIKAL)
Secret key pernah ada dalam git history. **Rotate key di ToyyibPay dashboard sekarang.**

```bash
cd api
npx wrangler secret put TOYYIBPAY_USER_SECRET_KEY
# paste key baru
```

### 2. CDN / R2 Public Access
`https://cdn.dinoempire.my` return 503. Gambar tidak boleh diakses.

1. Cloudflare Dashboard → R2 → `dino-empire-assets`
2. Settings → Enable Public Access
3. Custom Domains → Add `cdn.dinoempire.my`
4. Deploy semula API

### 3. Migration
```bash
cd api && npx wrangler d1 migrations apply dino-empire-db --remote
```

## Tugas Semasa

### Upload Gambar
- Endpoint: `POST /api/v1/admin/upload`
- Fail: `api/src/controllers/uploadController.js`
- R2 binding: `IMAGES_BUCKET`

### ToyyibPay
- Service: `api/src/services/toyyibpayService.js`
- Callback: `/api/v1/payment/toyyibpay/callback`
- Hash validation ada

### EasyParcel
- Service: `api/src/services/easyParcelService.js`
- Callback: `/api/v1/easyparcel/callback`

## Pengesahan (Better Auth — Google OAuth)

- **Satu sistem** untuk pelanggan & admin: Better Auth (`api/src/auth.js`), mount di `/api/auth/*`.
- Login **Google sahaja**. Sesi cookie 7 hari; cookie kongsi antara subdomain (`COOKIE_DOMAIN=.dinoempire.my`).
- Jadual auth: `user`, `session`, `account`, `verification` (migration `0017_better_auth.sql`).
- **Admin** = email dalam allowlist `SUPERADMIN_EMAILS` / `STAFF_EMAILS` (padanan tepat, case-insensitive). Email luar allowlist → 403.
- PIN/OTP lama sudah **dibuang** (`adminSession.js` dipadam, `adminPin` di-null). Cloudflare Access kekal sebagai fallback pilihan sahaja.
- Secrets: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (wrangler secret put).
- Dev lokal: isi `api/.dev.vars` (lihat `.dev.vars.example`) — `BETTER_AUTH_URL=http://localhost:8787`, `COOKIE_DOMAIN=""`. `DEV_AUTH_BYPASS=local-dev-only` untuk bypass admin semasa dev.
- Pelanggan: `/log-masuk` (storefront), portal `/langganan` berasaskan sesi; langganan & points lama auto-claim ikut email Google yang sama.

## Kunci Integrasi (Dashboard Admin)

- ToyyibPay & EasyParcel boleh diset sendiri oleh superadmin di **tab Integrasi** (`/api/v1/admin/integrations/*`).
- Simpanan: `sistem_ayarlari.kunci_integrasi` — JSON AES-256-GCM, kunci derivasi PBKDF2 daripada `BETTER_AUTH_SECRET`. Kedahuluan: DB override > env fallback (cache ~60s).
- **JANGAN** paparkan/log nilai penuh di mana-mana (API hanya pulang mask `••••xxxx`; `logAudit` wajib mask).
- Jangan tambah `kunci_integrasi`/`kunciIntegrasi` ke `getPublicSettings` atau mana-mana response awam.

## Perintah Berguna

```bash
npm run dev
cd api && npx wrangler deploy
cd api && npx wrangler secret list
cd api && npx wrangler d1 migrations apply dino-empire-db --remote
```

## Semak Sebelum Commit

- [ ] Tiada perkataan Turki
- [ ] Tiada secret hardcode
- [ ] Upload gambar berfungsi (jika ubah)
- [ ] Mobile responsive (jika ubah UI)

## Fail Dikemaskini (14 Okt 2026)

- `api/wrangler.toml` — secret dikeluarkan
- `api/src/services/emailService.js` — Melayu + RM
- `api/migrations/0012_malaysia_defaults.sql` — default Malaysia
- `client/index.html` — Open Graph
- `api/src/app.js` — cron fallback betul

---

**Ringkasan**: Pastikan secret tidak dalam git, CDN public, UI Melayu, dan jangan introduce Turki.
