#!/usr/bin/env node
/**
 * Penjana ilustrasi SVG berlabel untuk Manual Pentadbir (17 bab).
 * Output: client/public/guide/bab-01.svg ... bab-17.svg
 * Gaya: infographic berlabel, teks besar kontras tinggi (mesra warga emas).
 * Jalankan: node scripts/generate-guide-svg.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'client', 'public', 'guide');
mkdirSync(OUT, { recursive: true });

const W = 900, H = 560;
const C = {
  bg: '#f8fafc', ink: '#0f172a', sub: '#475569', line: '#cbd5e1',
  amber: '#f59e0b', amberDark: '#b45309', green: '#10b981', red: '#ef4444',
  blue: '#3b82f6', panel: '#ffffff', dark: '#1e293b',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── Primitif lukisan ──
const box = (x, y, w, h, { fill = C.panel, stroke = C.line, rx = 14, sw = 2, dash } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const text = (x, y, s, { size = 18, weight = 'normal', fill = C.ink, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const label = (x, y, s, { fill = C.sub, size = 15, anchor = 'start' } = {}) => text(x, y, s, { size, fill, anchor });
const badge = (x, y, n, color = C.amber) =>
  `<circle cx="${x}" cy="${y}" r="17" fill="${color}"/>` +
  text(x, y + 7, String(n), { size: 20, weight: 'bold', fill: '#ffffff', anchor: 'middle' });
const arrow = (x1, y1, x2, y2, color = C.amberDark) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3.5"/>` +
  `<circle cx="${x2}" cy="${y2}" r="6" fill="${color}"/>`;
const btn = (x, y, w, h, s, { fill = C.amber, inkC = '#ffffff', size = 17 } = {}) =>
  box(x, y, w, h, { fill, stroke: 'none', rx: 999 }) + text(x + w / 2, y + h / 2 + 6, s, { size, weight: 'bold', fill: inkC, anchor: 'middle' });

// ── Kerangka setiap slide ──
const frame = (bab, title, subtitle, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect width="${W}" height="92" rx="0" fill="${C.dark}"/>
<rect x="28" y="18" width="120" height="56" rx="12" fill="${C.amber}"/>
${text(88, 53, `BAB ${bab}`, { size: 24, weight: 'bold', fill: '#0f172a', anchor: 'middle' })}
${text(170, 45, title, { size: 26, weight: 'bold', fill: '#ffffff' })}
${text(170, 72, subtitle, { size: 15, fill: '#94a3b8' })}
<rect x="28" y="112" width="${W - 56}" height="${H - 152}" rx="18" fill="${C.panel}" stroke="${C.line}" stroke-width="2"/>
${inner}
${text(W / 2, H - 18, "Panduan Pentadbir DIN'O EMPIRE", { size: 13, fill: '#94a3b8', anchor: 'middle' })}
</svg>`;

// ── Kandungan 17 bab ──
const chapters = [
  { // 1 Papan Pemuka
    id: 'dashboard', title: 'Papan Pemuka', sub: 'Ringkasan jualan & kedai pada satu skrin',
    inner: `
${[0, 1, 2, 3].map((i) => box(58 + i * 200, 140, 180, 90)).join('')}
${['Jualan Hari Ini', 'Pesanan Baru', 'Produk Aktif', 'Pelanggan'].map((t, i) => label(70 + i * 200, 175, t, { size: 15 })).join('')}
${['RM 0', '0', '0', '0'].map((t, i) => text(70 + i * 200, 210, t, { size: 26, weight: 'bold', fill: C.amberDark })).join('')}
${box(58, 255, 780, 200, { fill: '#f1f5f9' })}
<polyline points="90,420 210,380 330,395 450,340 570,300 690,315 810,275" fill="none" stroke="${C.green}" stroke-width="5" stroke-linecap="round"/>
${badge(58, 480, 1)}${label(84, 486, '4 kotak ini menunjukkan angka penting kedai anda', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(490, 480, 2)}${label(516, 486, 'Graf menunjukkan arah jualan naik atau turun', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 2 Tema & Warna
    id: 'theme', title: 'Tema & Warna', sub: 'Tukar warna website & dashboard',
    inner: `
${box(58, 140, 300, 300)}
${label(78, 172, 'Menu: Tema & Warna', { size: 17, weight: 'bold' })}
${[C.amber, C.green, C.blue, '#8b5cf6', '#ec4899', '#14b8a6'].map((c, i) => `<circle cx="${95 + (i % 3) * 90}" cy="${215 + Math.floor(i / 3) * 80}" r="30" fill="${c}"/>`).join('')}
${badge(88, 415, 1)}${label(114, 421, 'Pilih warna yang anda suka', { fill: C.ink, size: 16, weight: 'bold' })}
${arrow(640, 470, 640, 430)}
${btn(430, 480, 200, 52, 'Simpan Tema')}
${badge(430, 470, 2)}${label(456, 476, 'Jangan lupa klik simpan!', { fill: C.red, size: 16, weight: 'bold' })}
${box(390, 150, 450, 240, { fill: '#f1f5f9' })}
${label(410, 190, 'Contoh: warna baru terus kelihatan di website', { size: 16, weight: 'bold' })}
${box(410, 210, 180, 60, { fill: C.amber, stroke: 'none' })}${label(430, 246, 'Butang Utama', { fill: '#ffffff', size: 17, weight: 'bold' })}
${box(610, 210, 180, 60)}${label(630, 246, 'Kotak Kandungan', { size: 16 })}
${box(410, 290, 380, 60, { fill: '#e2e8f0', stroke: 'none' })}${label(430, 326, 'Latar Belakang', { size: 16 })}`
  },
  { // 3 Unjuran Kewangan
    id: 'trajectory', title: 'Unjuran Kewangan', sub: 'Anggaran pendapatan akan datang',
    inner: `
${box(58, 140, 780, 230, { fill: '#f1f5f9' })}
<line x1="100" y1="330" x2="800" y2="330" stroke="${C.line}" stroke-width="2"/>
<line x1="100" y1="330" x2="100" y2="170" stroke="${C.line}" stroke-width="2"/>
<line x1="100" y1="300" x2="500" y2="260" stroke="${C.blue}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 14"/>
<line x1="500" y1="260" x2="780" y2="190" stroke="${C.green}" stroke-width="5" stroke-linecap="round"/>
${label(120, 355, 'Bulan ini', { size: 15 })}
${label(720, 355, 'Anggaran bulan depan', { size: 15 })}
${box(58, 400, 360, 100)}
${label(78, 440, 'Unjuran 30 hari', { size: 16, weight: 'bold' })}
${text(78, 478, 'RM 0', { size: 28, weight: 'bold', fill: C.green })}
${badge(470, 460, 1)}${label(496, 466, 'Garis putus-putus = sejarah jualan sebenar', { fill: C.ink, size: 16, weight: 'bold' })}
${badge(470, 500, 2)}${label(496, 506, 'Garis hijau = anggaran masa hadapan', { fill: C.ink, size: 16, weight: 'bold' })}`
  },
  { // 4 Analitik & Pasaran
    id: 'analytics', title: 'Analitik & Pasaran', sub: 'Lihat produk paling laris & lawangan',
    inner: `
${box(58, 140, 370, 240, { fill: '#f1f5f9' })}
${label(78, 172, 'Produk Paling Laris', { size: 17, weight: 'bold' })}
${[['A', 200, C.amber], ['B', 150, C.blue], ['C', 110, C.green]].map(([t, w, c], i) => box(90, 195 + i * 55, w, 34, { fill: c, stroke: 'none', rx: 8 }) + label(100, 218 + i * 55, `Produk ${t}`, { fill: '#ffffff', size: 15, weight: 'bold' })).join('')}
${box(470, 140, 370, 240, { fill: '#f1f5f9' })}
${label(490, 172, 'Lawangan Website', { size: 17, weight: 'bold' })}
<circle cx="655" cy="265" r="75" fill="${C.amber}"/><path d="M655 265 L655 190 A75 75 0 0 1 726 300 Z" fill="${C.blue}"/>
${label(490, 370, 'Telefon vs Komputer', { size: 15 })}
${badge(58, 440, 1)}${label(84, 446, 'Angka ini membantu anda rancang stok', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(470, 440, 2)}${label(496, 446, 'Data dikumpul secara automatik', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 5 CMS
    id: 'cms', title: 'Pengurusan CMS', sub: 'Ubah ayat & banner laman website',
    inner: `
${box(58, 140, 780, 44, { fill: C.amber, stroke: 'none' })}
${text(W / 2, 168, 'Selamat Datang! Pengumuman kedai di sini', { size: 16, weight: 'bold', fill: '#ffffff', anchor: 'middle' })}
${badge(855, 162, 1)}
${box(58, 200, 780, 120, { fill: C.dark, stroke: 'none' })}
${text(W / 2, 250, 'Tajuk Besar Muka Depan', { size: 28, weight: 'bold', fill: '#ffffff', anchor: 'middle' })}
${text(W / 2, 285, 'Ayat sambutan pelanggan', { size: 16, fill: '#94a3b8', anchor: 'middle' })}
${badge(855, 260, 2)}
${box(58, 340, 500, 120)}
${label(78, 375, 'Menu: Pengurusan CMS', { size: 17, weight: 'bold' })}
${label(78, 405, 'Klik teks lama, taip teks baru,', { size: 16 })}
${label(78, 430, 'kemudian klik butang simpan.', { size: 16 })}
${btn(600, 375, 200, 52, 'Simpan CMS')}`
  },
  { // 6 Bio TikTok
    id: 'bio', title: 'Tetapan Bio TikTok', sub: 'Urus video Reels & pautan bio',
    inner: `
${box(320, 130, 250, 330, { fill: C.dark, stroke: 'none', rx: 30 })}
${box(338, 160, 214, 220, { fill: '#334155', stroke: 'none', rx: 10 })}
<circle cx="445" cy="270" r="34" fill="${C.amber}"/>
<polygon points="435,250 435,290 468,270" fill="#ffffff"/>
${label(360, 410, 'Preview Telefon', { fill: '#94a3b8', size: 15, anchor: 'middle' })}
${box(620, 140, 220, 130)}
${label(640, 172, 'Video TikTok', { size: 16, weight: 'bold' })}
${label(640, 202, 'Tampal pautan video', { size: 15 })}
${label(640, 226, 'Reels anda di sini', { size: 15 })}
${box(620, 290, 220, 130)}
${label(640, 322, 'Pautan Bio', { size: 16, weight: 'bold' })}
${badge(320, 490, 1)}${label(346, 496, 'Tampal pautan, klik simpan', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(620, 470, 2)}${label(646, 476, 'Video terus muncul di website', { fill: C.ink, size: 17, weight: 'bold' })}
${btn(620, 480, 160, 46, 'Simpan', { size: 15 })}`
  },
  { // 7 Maklumat Hubungan
    id: 'contact', title: 'Maklumat Hubungan', sub: 'Telefon, WhatsApp & alamat kedai',
    inner: `
${box(58, 140, 500, 330)}
${[['Telefon Kedai', '03-XXXX XXXX'], ['WhatsApp', '01X-XXX XXXX'], ['Alamat', 'Jalan ..., Kedah']].map(([t, p], i) => box(78, 160 + i * 90, 460, 74) + label(98, 188 + i * 90, t, { size: 15, fill: C.sub }) + text(98, 218 + i * 90, p, { size: 19, weight: 'bold' })).join('')}
${btn(600, 200, 220, 56, 'Simpan Maklumat')}
${badge(600, 190, 1)}${label(626, 196, 'Kemas kini nombor dengan', { fill: C.ink, size: 16, weight: 'bold' })}
${label(626, 220, 'nombor yang betul', { fill: C.ink, size: 16, weight: 'bold' })}
${badge(600, 320, 2)}${label(626, 326, 'Pelanggan akan guna nombor ini', { fill: C.ink, size: 16, weight: 'bold' })}
${label(626, 350, 'untuk hubungi anda', { fill: C.ink, size: 16, weight: 'bold' })}
${box(600, 390, 220, 60, { fill: '#dcfce7', stroke: C.green })}
${text(710, 428, 'WhatsApp', { size: 17, weight: 'bold', fill: C.green, anchor: 'middle' })}`
  },
  { // 8 Amaran & Stok
    id: 'inventory', title: 'Amaran & Kesihatan Stok', sub: 'Tiga warna amaran stok barang',
    inner: `
${[['HIJAU - Cukup', C.green, 'Stok selamat, tiada tindakan'], ['KUNING - Tipis', C.amber, 'Segerak tambah stok nanti'], ['MERAH - Habis', C.red, 'SEGERA: restok barang ini!']].map(([t, c, d], i) => box(58, 140 + i * 100, 480, 84, { fill: c, stroke: 'none', rx: 16 }) + text(78, 175 + i * 100, t, { size: 20, weight: 'bold', fill: '#ffffff' }) + label(78, 203 + i * 100, d, { fill: '#ffffff', size: 16 })).join('')}
${box(580, 140, 260, 284, { fill: '#f1f5f9' })}
${label(600, 172, 'Menu: Amaran & Stok', { size: 16, weight: 'bold' })}
${label(600, 205, 'Semak setiap hari', { size: 15 })}
${label(600, 230, 'sebelum buka kedai.', { size: 15 })}
${badge(580, 460, 1)}${label(606, 466, 'Merah = tindakan SEGERA!', { fill: C.red, size: 17, weight: 'bold' })}`
  },
  { // 9 Pesanan & Cetak Pos
    id: 'orders', title: 'Pesanan & Cetak Slip Pos', sub: 'Proses pesanan baru setiap hari',
    inner: `
${box(58, 140, 500, 90)}
${label(78, 172, 'Pesanan #10234 - RM 45.90', { size: 17, weight: 'bold' })}
${label(78, 200, 'Status: MENUNGGU BAYARAN', { size: 15, fill: C.amberDark })}
${box(58, 245, 500, 90)}
${label(78, 277, 'Pesanan #10235 - RM 120.00', { size: 17, weight: 'bold' })}
${label(78, 305, 'Status: DIBAYAR - sedia diproses', { size: 15, fill: C.green })}
${arrow(580, 290, 620, 290)}
${btn(640, 264, 190, 52, 'Cetak Slip Pos')}
${badge(58, 400, 1)}${label(84, 406, 'Pilih pesanan berstatus DIBAYAR', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(58, 440, 2)}${label(84, 446, 'Klik cetak slip & tampal pada bungkusan', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(58, 480, 3)}${label(84, 486, 'Serahkan bungkusan kepada kurier', { fill: C.ink, size: 17, weight: 'bold' })}
${box(640, 340, 190, 60, { fill: '#f1f5f9' })}
${label(655, 367, 'Slip mengandungi', { size: 14 })}
${label(655, 388, 'alamat pembeli', { size: 14 })}`
  },
  { // 10 Barangan
    id: 'products', title: 'Barangan (Produk)', sub: 'Tambah barang, ubah harga & gambar',
    inner: `
${box(58, 140, 260, 300)}
${box(78, 160, 220, 160, { fill: '#f1f5f9' })}
<circle cx="188" cy="225" r="42" fill="${C.amber}"/>
${text(188, 233, '+', { size: 40, weight: 'bold', fill: '#ffffff', anchor: 'middle' })}
${label(88, 345, 'Gambar produk (min. 2)', { size: 15 })}
${label(88, 370, 'Nama & harga', { size: 15 })}
${box(350, 140, 300, 80)}
${label(370, 172, 'Harga Sekarang', { size: 15, fill: C.sub })}
${text(370, 205, 'RM 25.00', { size: 24, weight: 'bold' })}
${arrow(660, 180, 700, 180)}
${box(710, 140, 130, 80)}
${text(775, 205, 'RM 30', { size: 22, weight: 'bold', fill: C.green, anchor: 'middle' })}
${badge(350, 280, 1)}${label(376, 286, 'Klik produk untuk ubah harga', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(350, 320, 2)}${label(376, 326, 'Setiap produk WAJIB ada 2 gambar', { fill: C.red, size: 17, weight: 'bold' })}
${btn(350, 360, 220, 52, '+ Tambah Produk')}`
  },
  { // 11 Kategori
    id: 'categories', title: 'Kategori Barang', sub: 'Susun barang mengikut jenis',
    inner: `
${['Pakaian', 'Makanan', 'Aksesori', 'Alat Dapur'].map((t, i) => box(58 + (i % 2) * 250, 140 + Math.floor(i / 2) * 80, 230, 60, { fill: '#eef2ff', stroke: C.blue })).join('') + ['Pakaian', 'Makanan', 'Aksesori', 'Alat Dapur'].map((t, i) => text(173 + (i % 2) * 250, 178 + Math.floor(i / 2) * 80, t, { size: 18, weight: 'bold', fill: C.blue, anchor: 'middle' })).join('')}
${badge(58, 330, 1)}${label(84, 336, 'Kategori membantu pelanggan cari barang', { fill: C.ink, size: 17, weight: 'bold' })}
${btn(58, 370, 220, 52, '+ Kategori Baru')}
${badge(320, 400, 2)}${label(346, 406, 'Namakan kategori dengan jelas', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 12 Pemulangan
    id: 'returns', title: 'Tuntutan Pemulangan', sub: 'Lulus atau tolak permintaan pelanggan',
    inner: `
${box(58, 140, 500, 130)}
${label(78, 172, 'Permintaan #R-88', { size: 17, weight: 'bold' })}
${label(78, 202, 'Sebab: saiz tidak sesuai', { size: 15 })}
${label(78, 230, 'Barang akan dipulangkan ke kedai', { size: 15, fill: C.sub })}
${arrow(580, 205, 620, 175)}
${btn(640, 150, 180, 50, 'Luluskan', { fill: C.green })}
${arrow(580, 205, 620, 245)}
${btn(640, 225, 180, 50, 'Tolak', { fill: C.red })}
${badge(58, 330, 1)}${label(84, 336, 'Semak sebab sebelum membuat keputusan', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(58, 370, 2)}${label(84, 376, 'Pelanggan menerima e-mel automatik', { fill: C.ink, size: 17, weight: 'bold' })}
${box(58, 410, 500, 60, { fill: '#f1f5f9' })}
${label(78, 446, 'Dana dipulangkan melalui kaedah bayaran asal', { size: 15 })}`
  },
  { // 13 Tetapan & Tambang
    id: 'settings', title: 'Tetapan & Tambang Pos', sub: 'Kadar penghantaran & mod cuti',
    inner: `
${box(58, 140, 400, 240)}
${label(78, 172, 'Tambang Pos (RM)', { size: 17, weight: 'bold' })}
${[['Pos Kedah', '6.00'], ['Pos Semenanjung', '8.00'], ['Pos Borneo', '15.00']].map(([t, v], i) => box(78, 190 + i * 60, 360, 48) + label(94, 220 + i * 60, t, { size: 16 }) + text(410, 220 + i * 60, v, { size: 18, weight: 'bold', anchor: 'end' })).join('')}
${box(490, 140, 350, 100, { fill: '#fef3c7', stroke: C.amber })}
${text(515, 180, 'MOD CUTI', { size: 20, weight: 'bold', fill: C.amberDark })}
${label(515, 210, 'Buka bila anda bercuti kedai', { size: 15 })}
${box(58, 410, 400, 60, { fill: '#f1f5f9' })}
${badge(490, 300, 1)}${label(516, 306, 'Kadar pos ikut kawasan pembeli', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(490, 350, 2)}${label(516, 356, 'Mod Cuti: kedai seketika ketika cuti', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 14 Jejak Audit
    id: 'audit', title: 'Jejak Audit', sub: 'Rekod semua tindakan pentadbir',
    inner: `
${box(58, 140, 780, 250, { fill: '#f1f5f9' })}
${[['10:02', 'admin@dinoempire.my  Ubah harga produk #231'], ['10:05', 'admin@dinoempire.my  Tambah produk baru'], ['10:11', 'staff@dinoempire.my   Cetak slip pos #10235']].map(([t, d], i) => box(78, 160 + i * 70, 740, 56) + text(98, 195 + i * 70, t, { size: 16, weight: 'bold', fill: C.blue }) + label(170, 195 + i * 70, d, { size: 16 })).join('')}
${badge(58, 440, 1)}${label(84, 446, 'Setiap perubahan direkod automatik', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(470, 440, 2)}${label(496, 446, 'Boleh kenal siapa buat apa & bila', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 15 Tiga Butang Pantas
    id: 'quicklinks', title: 'Tiga Butang Pantas', sub: 'Pintasan kerja harian anda',
    inner: `
${[['1', 'Semak Pesanan', 'Setiap pagi'], ['2', 'Semak Stok', 'Setiap petang'], ['3', 'Balas Pelanggan', 'Sepanjang hari']].map(([n, t, d], i) => box(58 + i * 270, 150, 240, 200, { fill: '#fffbeb', stroke: C.amber, sw: 3 }) + badge(98, 190 + 0, n) + text(178, 197, t, { size: 19, weight: 'bold', anchor: 'middle' }) + label(178, 235, d, { size: 15, anchor: 'middle' }) + box(98, 265, 160, 60, { fill: C.amber, stroke: 'none', rx: 10 }) + text(178, 302, 'BUKA', { size: 18, weight: 'bold', fill: '#ffffff', anchor: 'middle' })).join('')}
${badge(58, 420, 1)}${label(84, 426, 'Butang pantas di halaman utama dashboard', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(58, 460, 2)}${label(84, 466, 'Ikut rutin 3 langkah setiap hari', { fill: C.ink, size: 17, weight: 'bold' })}`
  },
  { // 16 Log Keluar
    id: 'logout', title: 'Log Keluar & Keselamatan', sub: 'Kunci kedai selepas selesai bekerja',
    inner: `
${box(230, 150, 440, 130, { fill: '#fee2e2', stroke: C.red, sw: 3 })}
<rect x="420" y="185" width="60" height="50" rx="8" fill="${C.red}"/>
<path d="M435 185 v-12 a15 15 0 0 1 30 0 v12" fill="none" stroke="${C.red}" stroke-width="7"/>
${text(465, 255, 'LOG KELUAR', { size: 16, weight: 'bold', fill: C.red, anchor: 'middle' })}
${badge(230, 330, 1)}${label(256, 336, 'SELALU log keluar selepas guna komputer kedai', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(230, 370, 2)}${label(256, 376, 'Jangan kongsi kata laluan/PIN dengan sesiapa', { fill: C.ink, size: 17, weight: 'bold' })}
${badge(230, 410, 3)}${label(256, 416, 'PIN baru? Tukar di menu Tetapan', { fill: C.ink, size: 17, weight: 'bold' })}
${box(230, 440, 440, 50, { fill: '#dcfce7', stroke: C.green })}
${text(450, 472, 'Kedai anda selamat!', { size: 17, weight: 'bold', fill: C.green, anchor: 'middle' })}`
  },
  { // 17 Jangan Panik
    id: 'faq', title: 'Jangan Panik!', sub: 'Panduan tenang bila ada masalah',
    inner: `
<circle cx="450" cy="200" r="55" fill="#dcfce7"/>
${text(450, 218, '?', { size: 60, weight: 'bold', fill: C.green, anchor: 'middle' })}
${[['Salah klik / salah padam?', 'Semua perubahan ada rekod di Jejak Audit'], ['Website nampak pelik?', 'Klik Segarkan Data API atau muat semula'], ['Pelanggan kata tak dapat bayar?', 'Semak status pesanan di menu Pesanan']].map(([q, a], i) => box(58 + 0, 280 + i * 64, 780, 54, { fill: '#f1f5f9' }) + label(80, 302 + i * 64, q, { size: 16, weight: 'bold', fill: C.ink }) + label(80, 324 + i * 64, a, { size: 14, fill: C.sub })).join('')}
${box(230, 490, 440, 44, { fill: '#fffbeb', stroke: C.amber })}
${text(450, 519, 'Tarik nafas. Semuanya boleh diselesaikan.', { size: 16, weight: 'bold', fill: C.amberDark, anchor: 'middle' })}`
  },
];

// ── Tulis fail ──
let n = 0;
for (const ch of chapters) {
  n += 1;
  const file = join(OUT, `bab-${String(n).padStart(2, '0')}-${ch.id}.svg`);
  writeFileSync(file, frame(n, ch.title, ch.sub, ch.inner));
  console.log(`OK ${file}`);
}
console.log(`\n${chapters.length} ilustrasi dijana.`);
