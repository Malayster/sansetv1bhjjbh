# Panduan Tema Cerah (Konsisten semua page)

> **Matlamat:** Tukar SEMUA page kedai daripada tema gelap lama kepada tema cerah,
> konsisten dengan homepage (Kasihku `kc-*`). Satu tema, satu tapak.

## Warna asas (ganti semua gelap)

| Token gelap (lama) | Token cerah (baru) |
|---|---|
| `bg-[#020507]` / `bg-[#060d11]` / `bg-[#090e11]` | `bg-[#faf9f6]` (atau `bg-white`) |
| `text-white` | `text-slate-900` |
| `text-white/60` `/50` `/40` `/30` `/20` | `text-slate-600` `/500` `/400` `/400` `/300` |
| `text-white/80` | `text-slate-700` |
| `bg-white/5` `/10` `/15` | `bg-slate-100` `/200` |
| `border-white/15` `/10` | `border-slate-200` |
| `text-slate-400` (atas gelap) | kekal `text-slate-500` |

## Peraturan

1. **Background halaman:** semua `min-h-screen` bertukar ke `bg-[#faf9f6]` (konsisten
   dengan `--kc-cream`).
2. **Kad:** `bg-white` + `border border-slate-200` + `rounded-2xl` (kalau dah ada kekalkan radius).
3. **Teks utama:** `text-slate-900`; teks sekunder `text-slate-600/500`.
4. **Aksen kekal emerald** `emerald-600` (#059669) — warna jenama, JANGAN ubah.
5. **Jangan sentuh:** logik, state, handler, API call, import. HANYA class tailwind warna/background.
6. **Jangan sentuh admin/** (dashboard glassmorphism gelap kekal — keputusan terdahulu).
7. **Semak hasil:** `npx eslint src/<fail>` mesti 0 error; `npx vite build` mesti OK.

## Sahkan selepas ubah
Selarikan pelbagai color ke token cerah. Selepas siap, lapor jumlah `text-white`/`bg-[#0` yang tinggal (mesti 0 kecuali dalam komponen admin yang tak disentuh).
