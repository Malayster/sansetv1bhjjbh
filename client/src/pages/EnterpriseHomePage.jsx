import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import api from '../lib/axios';

import { GlassNavbar } from '../components/home/glass/GlassNavbar';
import { GlassHero } from '../components/home/glass/GlassHero';
import { GlassMarquee } from '../components/home/glass/GlassMarquee';
import { GlassValue } from '../components/home/glass/GlassValue';
import { GlassProducts } from '../components/home/glass/GlassProducts';
import { GlassStats } from '../components/home/glass/GlassStats';
import { GlassTimeline } from '../components/home/glass/GlassTimeline';
import { GlassFaq } from '../components/home/glass/GlassFaq';
import { GlassFooter } from '../components/home/glass/GlassFooter';
import { MobileTabbar } from '../components/home/kasihku/MobileTabbar';

export function EnterpriseHomePage() {
    const { cartItems, addToCart, setIsSidebarOpen, toggleSidebar } = useCart();
    const { cms } = useSettings();

    const [products, setProducts] = useState([]);

    // CMS v2: homepage_v2 (baru) dengan fallback homepage_config (lama)
    const v2 = cms?.homepage_v2 || {};
    const config = { ...cms?.homepage_config, ...v2 };

    useEffect(() => {
        api.get('/api/v1/products')
            .then(res => {
                const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
                if (Array.isArray(list)) setProducts(list);
            })
            .catch(() => {});
    }, []);

    // Tambah produk ke troli (dari kad mana-mana)
    const handleAdd = (prod) => {
        addToCart({
            id: prod.id,
            ad: prod.ad,
            fiyat: prod.indirimliFiyat || prod.fiyat,
            resimUrl: prod.resimUrl,
            secilenRenk: 'Standard',
            quantity: 1
        });
    };

    return (
        <div className="min-h-screen overflow-x-hidden gl-root" style={{ background: '#0f0c29', paddingBottom: 56 }}>
            <SEO
                title="DIN'O EMPIRE | Barangan Premium Terus Dari Kilang Kuala Ketil"
                description="Beli pek makanan & barangan eksklusif berkualiti tinggi terus dari barisan pengeluaran Kilang Kuala Ketil. Jimat harga tanpa orang tengah, 100% Halal, pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/"
            />

            <GlassNavbar cartCount={cartItems.reduce((s, i) => s + (i.quantity || 1), 0)} />

            <GlassHero products={products} heroGrid={v2.heroGrid} onAdd={handleAdd} />

            <GlassMarquee />

            <GlassValue />

            <GlassProducts products={products} onAdd={handleAdd} />

            <GlassStats />

            <GlassTimeline timeline={v2.timeline || TIMELINE} />

            <GlassFaq faq={v2.faq || FAQ} />

            <GlassFooter />

            <MobileTabbar
                cartCount={cartItems.reduce((s, i) => s + (i.quantity || 1), 0)}
                onOpenCart={() => (typeof setIsSidebarOpen === 'function' ? setIsSidebarOpen(true) : toggleSidebar?.())}
            />
        </div>
    );
}

/* ── Data statik (fallback bila CMS tiada) ── */
const TIMELINE = [
    { yr: '2020', t: 'Mula Beroperasi', b: "DIN'O EMPIRE bermula — barangan terpilih gred eksklusif." },
    { yr: '2021', t: 'Pelanggan Meningkat', b: 'Pos pantas seluruh Malaysia melalui kurier berdaftar.' },
    { yr: '2022', t: 'Pek Keluarga', b: 'Saiz besar diperkenalkan untuk seisi keluarga.' },
    { yr: '2023', t: 'Pek Borong', b: 'Peniaga & katering mula membeli terus dari kilang.' },
    { yr: '2024', t: 'Merch Rasmi', b: "T-Shirt rasmi DIN'O EMPIRE diperkenalkan." },
    { yr: '2026', t: 'Kedai Dalam Talian', b: 'Kedai dalam talian sendiri — terus dari kilang Kuala Ketil.' },
    { yr: '2030', t: 'Menuju Ke Hadapan', b: 'Matlamat kami: lebih banyak barangan gred kilang untuk semua.' }
];

const FAQ = [
    { q: "Adakah produk DIN'O EMPIRE halal?", a: 'Ya. Semua produk kami diproses bersih mengikut piawaian ketat Halal di Kilang Kuala Ketil, Kedah.' },
    { q: 'Di mana saya boleh beli?', a: 'Terus di kedai dalam talian ini. Kami pos 24-48 jam ke seluruh Malaysia melalui kurier berdaftar.' },
    { q: 'Apa itu Pek Kilang & Pek Keluarga?', a: 'Pek Kilang adalah pek harga pengeluar dengan jimat sehingga 35% tanpa orang tengah. Pek Keluarga adalah saiz besar dua kali ganda untuk seisi keluarga.' },
    { q: 'Boleh beli secara borong untuk perniagaan saya?', a: 'Boleh. Hubungi kami melalui halaman Hubungi untuk harga borong dan pilihan penghantaran — balasan dalam 3 hari bekerja.' },
    { q: 'Adakah penghantaran ke seluruh Malaysia?', a: 'Ya. Kos penghantaran dikira semasa checkout sebelum anda bayar. Nombor penjejakan dihantar terus ke SMS/Emel anda.' }
];
