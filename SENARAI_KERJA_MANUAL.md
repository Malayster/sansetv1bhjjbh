# SENARAI KERJA MANUAL — DIN'O EMPIRE
**Dicipta:** 2026-12-03 · **Status:** code fixes DIPUSH & DEPLOYED to production 2026-12-03 ~12:05 UTC

## ⚡ STATUS SEMASA (dikemas kini 2026-12-03 ~12:05 UTC — DEPLOY SELESAI)

| Semakan | Keputusan |
|---|---|
| **Deploy produksi** | ✅ API (version `cb9a6bba`) + client + admin selesai. **Disahkan LIVE:** XSS callback di-escape ✓ simulate-order/logs 401 ✓ points balance 401 ✓ PIN login 401 mati ✓ `/api/auth/ok` 200 ✓ `/log-masuk` + butang Google dalam bundle ✓ |
| Login admin sekarang | ✅ Cloudflare Access (gerbang asal, tidak terjejas). Tab `/login` Google sedia berfungsi sebaik `GOOGLE_CLIENT_ID/SECRET` diset — **tanpa perlu deploy baru** |
| ⚠️ Drift kritikal ditemui+dibaiki | `langganan_items` + lajur `nota`/`guncellenmeTarihi` TIADA di DB remote → **ciri langganan senyap 500 di produksi selama ini** (0 baris langganan pernah berjaya). Migration `0019`+`0020` applied remote; `/subscriptions/me` kini 200 ✓ |
| `[[ratelimits]]` | ⚠️ Cloudflare menolak binding (error 10021, format sudah sah) — dijadikan TODO dalam `api/wrangler.toml`. Semak: plan Workers Free hadapi rate-limit binding? Aktifkan via dashboard/plan kemudian |
| Repo GitHub | Masih **AWAM** — sejarah git masih mengandungi kunci ToyyibPay/EasyParcel lama |
| **Rotate ToyyibPay** | 🔴 SATU-SATUNYA kunci sah yang masih terdedah. Hanya 2 nilai perlu diurus (disahkan pengguna): User Secret Key + Category Code — key-in di **dashboard → tab Integrasi** (selepas OAuth) atau CLI sekarang |
| Kesan deployment diketahui | Cipta langganan baru perlukan login Google (seksyen C dulu). Checkout/jejak/kedai: normal. ⚠️ WAJIB uji: 1 pesanan sebenar FPX + semak `[Payment]` log — semakan jumlah baru kini dikuatkuasakan |
| Push git | ✅ `1ef245b..7cd4b8d` dipush; commit drift-fix menyusul |
| `AUDIT-CHECK-NOISE` | Padam baris probe dari `admin_audit_log`/`admin_notifications` remote (boleh saya buat bila anda kata ya) |

## 🚀 JEJAK PEMITIGAN (status dikemas kini 2026-12-03)

1. ⏳ **Rotate ToyyibPay** di toyyibpay.com (±5 min, anda) — satu-satunya kunci yang masih sah & terdedah. Selepas itu: `! cd api && npx wrangler secret put TOYYIBPAY_USER_SECRET_KEY` (paste kunci baru) ATAP bila ciri Integrasi sudah live: dashboard → tab Integrasi.
2. ✅ SELESAI 2026-12-03 — migration remote, secret dipadam, dan **semua kod patched sudah di-deploy** (API+client+admin). Lubang XSS/enterprise/points/PIN disahkan tertutup live.
3. **Semak log/admin audit produksi** — sebelum hari ini sesiapa dengan `dino1234` boleh masuk; cari aktiviti pelik (pesanan berubah status, perubahan tetapan). Padam baris noise `AUDIT-CHECK-NOISE` hasil probe audit.
4. Siapkan seksyen C (Google OAuth) → set `BETTER_AUTH_SECRET` + `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` → deploy API+client+admin → login Google hidup, Access boleh dibuang jika anda mahu.

---

Semua item di bawah **hanya anda** yang boleh buat (perlukan akses dashboard/akaun). Tandai `[x]` bila selesai.

---

## A. 🔴 KRITIKAL — ROTATE KUNCI (buat HARI INI)

> **BARU (2026-12-03):** selepas ciri *Integrasi* di-deploy, rotate boleh dibuat terus dari
> **dashboard admin → tab Integrasi** (key-in + butang "Uji Sambungan", simpan terenkripsi AES-256-GCM).
> Arahan CLI di bawah kekal untuk setup pertama / jika belum login Google.

Kunci produksi berikut terdedah dalam sejarah git repo ini (dan repo berada di GitHub). Walaupun fail docs telah diredaksi, **nilai lama kekal dalam commit lama** (`b0a549c`, `029fe1b`, `8e60177`, `90715c9`, `5dd3dee`, `abad793`). Sehingga dirotasi, penyerang boleh palsukan callback ToyyibPay.

- [ ] **A1. ToyyibPay User Secret Key** (bermula `buy5h8p1…`)
  1. Log masuk https://toyyibpay.com → Dashboard → Account Information → *User Secret Key* → regenerate/simpan yang baru
  2. Set di produksi:
     ```bash
     cd api && npx wrangler secret put TOYYIBPAY_USER_SECRET_KEY
     # paste kunci baru
     ```
  3. Kemas kini `api/.dev.vars` (lokal) dengan nilai baru
- [ ] **A2. EasyParcel Client Secret** (bermula `06311766…`)
  1. Dashboard EasyParcel → integrasi/API → regenerate secret
  2. ```bash
     cd api && npx wrangler secret put EASYPARCEL_CLIENT_SECRET
     # (dan EASYPARCEL_CLIENT_ID jika turut dijana semula)
     ```
- [ ] **A3. Audit pesanan selepas rotate** — semak dashboard ToyyibPay & senarai admin: cari pesanan ditanda "dibayar" tanpa transaksi sepadan (lubang hash-bypass mungkin sudah disalah guna sebelum ini). Buat refund/penyesuaian jika perlu.
- [x] **A4. Padam secret lama Cloudflare** — SELESAI 2026-12-03: `ADMIN_SESSION_SECRET` dipadam dari worker produksi; PIN/OTP login mati (Access fallback masih aktif). `TEAM_DOMAIN`/`POLICY_AUD` kekal sampai OAuth Google siap.

## B. 🔴 SEJARAH GIT (perlukan keputusan anda)

- [ ] **B1. Sahkan status repo** — jika `Malayster/sansetv1bhjjbh` **awam**, sesiapa sudah boleh muat turun kunci lama (sebelum rotate pun sudah cukup sebab). Pertimbangkan jadi private sementara: GitHub → Settings → Danger Zone → Change visibility.
- [ ] **B2. Rewrite sejarah git** (membuang fail docs berahsia dari semua commit lama) — SAYA BOLEH BUAT bila anda lulus, tetapi ia **force-push** (memadam commit lama secara kekal):
  ```bash
  pip install git-filter-repo
  git filter-repo --invert-paths \
    --path docs/payment_gateways.md \
    --path docs/LAPORAN_AUDIT_SISTEM_DAN_PELAN_PEMBAIKAN.md
  git push --force origin main
  ```
- [ ] **B3. Selepas rewrite:** buka GitHub Support ticket untuk buang cache commit, dan beritahu kolaborator (jika ada) supaya `git fetch + git reset --hard origin/main`.

## C. 🟠 GOOGLE CLOUD — OAUTH CLIENT (syarat login berfungsi)

Sistem login baru (pelanggan + admin) **belum boleh digunakan** sehingga ini siap:

- [ ] **C1.** https://console.cloud.google.com → pilih/cipta projek (cth. `dino-empire`)
- [ ] **C2.** APIs & Services → OAuth consent screen:
  - Type: **External** · App name: DIN'O EMPIRE · SUPPORT email anda
  - Scopes: `openid`, `email`, `profile`
  - Jika status *Testing*: tambah emel anda + semua staff/admin sebagai Test Users (atau *Publish app*)
- [ ] **C3.** Credentials → Create Credentials → **OAuth client ID** → type **Web application**, tambah *Authorized redirect URIs*:
  - `https://api.dinoempire.my/api/auth/callback/google`
  - `http://localhost:8787/api/auth/callback/google`
- [ ] **C4.** Salin **Client ID** + **Client Secret** → guna dalam D1.

## D. 🟠 DEPLOY (turutan WAJIB — selepas A & C)

- [ ] **D1. Secrets API produksi:**
  ```bash
  cd api
  npx wrangler secret put BETTER_AUTH_SECRET      # jana: openssl rand -base64 32
  npx wrangler secret put GOOGLE_CLIENT_ID        # dari C4
  npx wrangler secret put GOOGLE_CLIENT_SECRET    # dari C4
  ```
- [ ] **D2. `.dev.vars` lokal** untuk uji dulu — contoh:
  ```
  BETTER_AUTH_SECRET="…hasil openssl rand…"
  GOOGLE_CLIENT_ID="…dari C4…"
  GOOGLE_CLIENT_SECRET="…dari C4…"
  BETTER_AUTH_URL="http://localhost:8787"
  COOKIE_DOMAIN=""
  SUPERADMIN_EMAILS="afalfarizy@gmail.com"
  ```
  Kemudian `npm run migrate --prefix api` (lokal) dan `npm run dev` dari root → uji login Google penuh di `http://localhost:8000/log-masuk`
- [ ] **D3. Migration D1 produksi** (aditif, selamat):
  ```bash
  cd api && npx wrangler d1 migrations apply dino-empire-db --remote
  ```
- [ ] **D4. Deploy API:** `cd api && npx wrangler deploy`
- [ ] **D5. ⚠️ UJI PEMBAYARAN SEBELUM LAUNCH:** buat satu pesanan sebenar bernilai kecil (RM) melalui FPX penuh. Semakan jumlah kini **dikuatkuasakan** — jika ToyyibPay tidak hantar medan jumlah seperti dijangka, payment sah mungkin ditolak. Pantau:
  ```bash
  cd api && npx wrangler tail | grep -E "Payment|amount|points"
  ```
  Jika gagal → beritahu saya, saya longgarkan fallback.
- [ ] **D6. Deploy storefront:** `cd client && npm run build && npx wrangler deploy`
- [ ] **D7. Deploy admin:** `cd admin && npm run deploy`
- [ ] **D8. Uji login produksi (PENTING):** `https://dinoempire.my/?login=1` → Google → mendarat di **dashboard Akaun baru** (`/langganan`). Uji: tab Tawaran (heart kegemaran), Tetapan (simpan telefon/alamat, kod rujukan), navbar sticky (bar melekat, banner scroll hilang), peta Hubungi/Tentang = Kuala Ketil (halus pin jika perlu), `?ref=` (window incognito + akaun lain → 10 points kedua-dua). Chrome **dan** Safari. Lanjutan admin: **Semua login kini melalui modal di frontend utama — `/log-masuk` & halaman login admin berdiri sendiri telah dibuang.** Untuk admin: log masuk dulu di dinoempire.my, kemudian buka `admin.dinoempire.my` (cookie dikongsi `.dinoempire.my`). ⚠️ Selagi aplikasi **Cloudflare Access** masih aktif pada admin.dinoempire.my, ia akan minta login Access dahulu — untuk 100% login dari frontend, buang aplikasi Access admin di Zero Trust dashboard (langkah E3).
- [ ] **D9. Uji auto-claim:** log masuk dengan email Google yang sama dengan pelanggan lama → langganan + points mesti muncul.
- [ ] **D10. Push commit `7c530e0` ke GitHub** (setelah anda selesa — saya boleh buat bila anda kata "push").
- [ ] **D11. Key-in kunci di dashboard:** selepas login admin → tab **Integrasi** → masukkan ToyyibPay User Secret Key + Category Code → **Uji Sambungan** → OK; sama untuk EasyParcel (Client ID/Secret + "Sambung EasyParcel"). Ini menggantikan keperluan CLI untuk rotate kunci pada masa depan.

## E. 🟠 CLOUDFLARE DASHBOARD

- [ ] **E1. R2 → bucket `dino-empire-assets`:** imbas & **padam fail `.svg` sedia ada** (lubang stored-XSS lama).
- [ ] **E2. R2 → Settings → Custom Domain `cdn.dinoempire.my`** → tambah *Custom headers*:
  - `Content-Security-Policy: default-src 'none'`
  - `X-Content-Type-Options: nosniff`
  - (pastikan *Enable public access* hidup — item tertunggak dari README lama)
- [ ] **E3. Zero Trust (Cloudflare Access):** selepas D8 disahkan, putuskan — buang aplikasi Access untuk `admin.dinoempire.my` (Google + allowlist sahaja), **atau** kekalkan sebagai lapisan kedua (sokongan kod masih ada; jika kekalkan, tambah `ACCESS_TEAM_DOMAIN` + `ACCESS_AUD` sebagai secret).
- [ ] **E4. Workers → dinoempire-api → Rate Limits:** sahkan binding `API_RATE_LIMITER`/`SENSITIVE_RATE_LIMITER` muncul selepas deploy D4.

## F. 🟡 E-MEL DOMAIN (dinoempire.my)

- [ ] **F1. SPF / DKIM / DMARC** — semak DNS dinoempire.my: jika emel jualan dihantar melalui *Email Sending* Workers, tambah rekod DKIM/SPF yang diberikan Cloudflare + dasar DMARC (`_dmarc` TXT, mula `p=none` → monitor → `p=quarantine`).
- [ ] **F2. ⚠️ Semak alamat pengirim:** kod hantar sebagai `afalfarizy@gmail.com` tetapi binding `EMAIL` pada zone `dinoempire.my` **mungkin menolak** (Email Sending memerlukan domain milik worker). Jika emel gagal: tukar `SMTP_SENDER`/`SMTP_REPLY_TO` (api/wrangler.toml) ke alamat `@dinoempire.my` dan verify domain di dashboard Email.
- [ ] **F3. Uji hantar emel** (pengesahan pesanan + jejak) selepas deploy.

## G. 🟡 KUALITAS OPERASI

- [ ] **G1. Cloudflare → Workers → Observability (Logs):** biasa diri dengan log `[Payment]`, `[Cron]`, `[customerAuth]`.
- [ ] **G2. Esok harinya:** sahkan cron billing langganan jalan (`[Cron] Subscription billing:` dalam log; tiada pesanan berganda).
- [ ] **G3. GitHub → Settings → Secrets and variables (Actions):** buang secret lama `ADMIN_SESSION_SECRET` jika ada; sahkan `CLOUDFLARE_API_TOKEN` skop minimum.
- [ ] **G4. GitHub → Security → Dependabot alerts:** semak & selesaikan yang tertunggak.
- [ ] **G5. (Pilihan) Cloudflare Turnstile** untuk anti-bot checkout — middleware sedia ada; perlu (a) buat widget di dashboard, (b) `npx wrangler secret put TURNSTILE_SECRET`, (c) saya pasang widget di client (kerja kod, beritahu saya).

## H. 🟢 PELAN RELEASE SETERUSNYA (bila pelanggan sudah claim akaun)

- [ ] **H1.** Set `ALLOW_LEGACY_SUBSCRIPTION_TOKENS = "false"` dalam `api/wrangler.toml` → deploy → monitor sebulan → buang kod fallback + lajur `paymentToken` + UI mod lama.
- [ ] **H2.** Buang lajur `adminPin` daripada schema (migration drop).
- [ ] **H3.** Pertimbang baik-baiki (dari laporan audit, keutamaan rendah): had penggunaan kupon, semakan zon alamat (Sabah/Sarawak vs Semenanjung), pagination senarai admin, CSP pada worker admin.

---

## Ringkasan status

| Bahagian | Status |
|---|---|
| Kod auth + semua pembetulan keselamatan | ✅ Selesai, diuji (95/95), di-commit lokal `7c530e0` |
| Push ke GitHub | ⏳ Menunggu kata anda |
| Deploy produksi | ⏳ Menunggu A, C, D |
| Rotate kunci | 🔴 BELUM — paling kritikal |
| OAuth Google | 🔴 BELUM — tanpa ini login tak berfungsi |
| Sejarah git, R2, DMARC, Turnstile | ⏳ Mengikut bahagian B, E, F, G |

**Sudah buat sesuatu dari senarai ini?** Tandai `[x]` dan beritahu saya langkah mana yang seterusnya.
