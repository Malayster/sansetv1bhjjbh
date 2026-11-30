# Pelan: Rombak Homepage — Gaya Glassmorphism Rebuild (1:1)

## Context
Homepage sekarang bercampur-campur (klon Kasihku lama + komponen glass separuh siap). Anda mahu homepage menyerupai **design `din-o-empire-glassmorphism-rebuild.html` 1:1** — layout, struktur seksyen & gaya sama — dengan **latar plain** (bukan gradient/blobs). Fail rujukan sudah dibaca; struktur design itu jelas.

## Apa yang dibuat

### 1. Homepage ikut design mockup 1:1
Struktur seksyen (turutan sama seperti mockup):
1. **Navbar pill** — sticky atas, logo + 5 pautan + troli (ikon + badge)
2. **Hero** — kiri: pill + H1 besar + penerangan + 2 butang; kanan: kad produk kaca (harga, jimat 35%, butang tambah)
3. **Marquee** — tagline bergerak
4. **Kad nilai** — 3 kad (Terus Dari Kilang, 100% Halal JAKIM, Pos 24-48 Jam)
5. **Produk** — grid 3 kad terlaris dari API
6. **Stats + Sijil** — 3 nombor count-up + 7 sijil persijilan
7. **Timeline** — perjalanan syarikat 7 era
8. **FAQ** — accordion
9. **Footer** — ringkas center

### 2. Latar PLAIN
- Satu warna rata sahaja: `#0f0c29` (tiada gradient, tiada blobs)
- Kesan kaca (glass blur + border) kekal pada kad seperti design

### 3. CMS & fungsi kekal
- Semua kandungan (produk, teks, timeline, FAQ) dari CMS `homepage_v2` seperti sekarang
- Troli, tambah-ke-troli, SEO — tak berubah

### 4. Fail diubah
- `client/src/components/home/glass/*` — kemas kini layout supaya tepat sama dengan mockup (hero-card kaca, pill navbar, marquee full-width)
- `client/src/glass.css` — pastikan semua kelas padan dengan design (pill navbar sticky, kad hero, grid)
- `client/src/pages/EnterpriseHomePage.jsx` — susun semula seksyen ikut urutan mockup
- Buang kelas lama yang tak digunakan

## Verifikasi
1. `npm run build` + `npm run lint` — 0 error
2. Buka localhost:8000 — banding visual dengan design mockup: navbar pill, hero split, marquee, 3 kad nilai, grid produk, stats, timeline, FAQ, footer
3. Semak latar plain (tiada gradient), kad kaca berfungsi, troli berfungsi