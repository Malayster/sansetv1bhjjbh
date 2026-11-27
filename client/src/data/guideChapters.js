/**
 * Senarai 17 bab Manual Pentadbir (Ensiklopedia Warga Emas).
 * Dipakai bersama oleh ElderlyUserGuideModal dan GuideImagesTab.
 * `fallback` = ilustrasi SVG lalai dalam client/public/guide/
 * (dijana oleh scripts/generate-guide-svg.mjs).
 */
export const GUIDE_CHAPTERS = [
    { id: 'dashboard', num: 1, title: 'Papan Pemuka', fallback: '/guide/bab-01-dashboard.svg' },
    { id: 'theme', num: 2, title: 'Tema & Warna', fallback: '/guide/bab-02-theme.svg' },
    { id: 'trajectory', num: 3, title: 'Unjuran Kewangan', fallback: '/guide/bab-03-trajectory.svg' },
    { id: 'analytics', num: 4, title: 'Analitik & Pasaran', fallback: '/guide/bab-04-analytics.svg' },
    { id: 'cms', num: 5, title: 'Pengurusan CMS', fallback: '/guide/bab-05-cms.svg' },
    { id: 'bio', num: 6, title: 'Tetapan Bio TikTok', fallback: '/guide/bab-06-bio.svg' },
    { id: 'contact', num: 7, title: 'Maklumat Hubungan', fallback: '/guide/bab-07-contact.svg' },
    { id: 'inventory', num: 8, title: 'Amaran & Kesihatan Stok', fallback: '/guide/bab-08-inventory.svg' },
    { id: 'orders', num: 9, title: 'Pesanan & Cetak Pos', fallback: '/guide/bab-09-orders.svg' },
    { id: 'products', num: 10, title: 'Barangan (Produk)', fallback: '/guide/bab-10-products.svg' },
    { id: 'categories', num: 11, title: 'Kategori Barang', fallback: '/guide/bab-11-categories.svg' },
    { id: 'returns', num: 12, title: 'Tuntutan Pemulangan', fallback: '/guide/bab-12-returns.svg' },
    { id: 'settings', num: 13, title: 'Tetapan & Tambang Pos', fallback: '/guide/bab-13-settings.svg' },
    { id: 'audit', num: 14, title: 'Jejak Audit', fallback: '/guide/bab-14-audit.svg' },
    { id: 'quicklinks', num: 15, title: 'Tiga Butang Pantas', fallback: '/guide/bab-15-quicklinks.svg' },
    { id: 'logout', num: 16, title: 'Log Keluar & Keselamatan', fallback: '/guide/bab-16-logout.svg' },
    { id: 'faq', num: 17, title: 'Panduan Jangan Panik', fallback: '/guide/bab-17-faq.svg' },
];

export const getGuideChapter = (id) => GUIDE_CHAPTERS.find((c) => c.id === id) || null;
