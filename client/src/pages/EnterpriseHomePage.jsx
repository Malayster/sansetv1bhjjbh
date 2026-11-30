import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import api from '../lib/axios';

import { HeroSection } from '../components/home/kasihku/HeroSection';
import { TickerStrip } from '../components/home/kasihku/TickerStrip';
import { BeliefSection } from '../components/home/kasihku/BeliefSection';
import { BestSellers } from '../components/home/kasihku/BestSellers';
import { TrustAwards } from '../components/home/kasihku/TrustAwards';
import { HeritageTimeline } from '../components/home/kasihku/HeritageTimeline';
import { AboutFactory } from '../components/home/kasihku/AboutFactory';
import { FaqAccordion } from '../components/home/kasihku/FaqAccordion';
import { MobileTabbar } from '../components/home/kasihku/MobileTabbar';

export function EnterpriseHomePage() {
    const { cartItems, addToCart } = useCart();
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

    // Flagship products from database
    const pekKilang = products.find(p => p.slug === 'pek-kilang-dino-special') || KATEGORI.pekKilang;
    const featured3DProduct = products.find(p => p.id === config.featuredProductId) || pekKilang;
    const pekKeluarga = products.find(p => p.slug === 'pek-keluarga-dino-empire') || KATEGORI.pekKeluarga;
    const tshirt = products.find(p => p.slug === 't-shirt-rasmi-dino-empire') || KATEGORI.tshirt;

    return (
        <div className="min-h-screen overflow-x-hidden kk2-root">
            <SEO
                title="DIN'O EMPIRE | Barangan Premium Terus Dari Kilang Kuala Ketil"
                description="Beli pek makanan & barangan eksklusif berkualiti tinggi terus dari barisan pengeluaran Kilang Kuala Ketil. Jimat harga tanpa orang tengah, 100% Halal, pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/"
            />

            <HeroSection
                heroHeadline={config.heroHeadline || "Kualiti kilang tanpa kompromi."}
                heroSubtitle={config.heroSubtitle}
                ctaPrimary={config.ctaPrimaryText || "Beli Pek Kilang (RM 28.00)"}
                heroGrid={v2.heroGrid}
                featuredProduct={featured3DProduct}
                onAdd={handleAdd}
            />

            <TickerStrip items={v2.marquee} />

            <BeliefSection beliefText={config.beliefText} />

            <BestSellers products={products} fallbackProducts={[pekKilang, pekKeluarga, tshirt, featured3DProduct]} onAdd={handleAdd} />

            <TrustAwards stats={v2.stats || STATS} anugerah={v2.anugerah || AWARDS} />

            <AboutFactory tentangKami={v2.tentangKami} />

            <HeritageTimeline timeline={v2.timeline || TIMELINE} />

            <FaqAccordion faq={v2.faq || FAQ} />

            <MobileTabbar cartCount={cartItems.reduce((s, i) => s + (i.quantity || 1), 0)} />
        </div>
    );
}

/* ── Data statik (fallback bila CMS tiada) ── */
const KATEGORI = {
    pekKilang: {
        id: '9c2410a7-f275-46d6-b4d7-0c44a54cedbd',
        ad: "Pek Kilang DIN'O Special",
        fiyat: 35.00,
        indirimliFiyat: 28.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 200,
        slug: 'pek-kilang-dino-special'
    },
    pekKeluarga: {
        id: '4b75c9da-6e1d-47a1-aca8-9021d21f0f33',
        ad: "Pek Keluarga DIN'O EMPIRE",
        fiyat: 65.00,
        indirimliFiyat: 50.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 150,
        slug: 'pek-keluarga-dino-empire'
    },
    tshirt: {
        id: 'a0e2c0ee-e9e4-486a-b1aa-c9f5d8b7b809',
        ad: "T-Shirt Rasmi DIN'O EMPIRE",
        fiyat: 45.00,
        indirimliFiyat: 39.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 100,
        slug: 't-shirt-rasmi-dino-empire'
    }
};

const TIMELINE = [
    { yr: '2020', t: 'Mula Beroperasi', b: "DIN'O EMPIRE bermula — barangan terpilih gred eksklusif." },
    { yr: '2021', t: 'Pelanggan Meningkat', b: 'Pos pantas seluruh Malaysia melalui kurier berdaftar.' },
    { yr: '2022', t: 'Pek Keluarga', b: 'Saiz besar diperkenalkan untuk seisi keluarga.' },
    { yr: '2023', t: 'Pek Borong', b: 'Peniaga & katering mula membeli terus dari kilang.' },
    { yr: '2024', t: 'Merch Rasmi', b: "T-Shirt rasmi DIN'O EMPIRE diperkenalkan." },
    { yr: '2026', t: 'Kedai Dalam Talian', b: 'Kedai dalam talian sendiri — terus dari kilang Kuala Ketil.' },
    { yr: '2030', t: 'Menuju Ke Hadapan', b: 'Matlamat kami: lebih banyak barangan gred kilang untuk semua.' }
];

const STATS = [
    { n: '2,000+', t: 'pesanan diproses' },
    { n: '100%', t: 'Halal & bersih' },
    { n: '5', t: 'tahun berkhidmat' }
];

const AWARDS = [
    { b: 'Halal JAKIM', s: 'Sijil rasmi', e: '🕌' },
    { b: 'ISO 22000', s: 'Keselamatan makanan', e: '✅' },
    { b: 'HACCP', s: 'Piawaian proses', e: '🛡️' },
    { b: 'GMP', s: 'Amalan pengilangan', e: '⚙️' },
    { b: 'MeSTI', s: 'Sijil makanan selamat', e: '🏅' },
    { b: 'Pendaftaran SSM', s: 'Enterprise berdaftar', e: '📜' },
    { b: 'Sijil Simpanan Makanan', s: 'Kilang berlesen', e: '🏭' }
];

const FAQ = [
    { q: "Adakah produk DIN'O EMPIRE halal?", a: 'Ya. Semua produk kami diproses bersih mengikut piawaian ketat Halal di Kilang Kuala Ketil, Kedah.' },
    { q: 'Di mana saya boleh beli?', a: 'Terus di kedai dalam talian ini. Kami pos 24-48 jam ke seluruh Malaysia melalui kurier berdaftar.' },
    { q: 'Apa itu Pek Kilang & Pek Keluarga?', a: 'Pek Kilang adalah pek harga pengeluar dengan jimat sehingga 35% tanpa orang tengah. Pek Keluarga adalah saiz besar dua kali ganda untuk seisi keluarga.' },
    { q: 'Boleh beli secara borong untuk perniagaan saya?', a: 'Boleh. Hubungi kami melalui halaman Hubungi untuk harga borong dan pilihan penghantaran — balasan dalam 3 hari bekerja.' },
    { q: 'Adakah penghantaran ke seluruh Malaysia?', a: 'Ya. Kos penghantaran dikira semasa checkout sebelum anda bayar. Nombor penjejakan dihantar terus ke SMS/Emel anda.' }
];
