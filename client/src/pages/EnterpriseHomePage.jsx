import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import SEO from '../components/SEO';
import api from '../lib/axios';
import {
    KkNavbar, KkHero, KkTicker, KkBelief, KkProducts, KkStats,
    KkHeritage, KkReviews, KkFaq, KkCta, KkTabbar, KkFooter
} from '../components/home/kkclone';

export function EnterpriseHomePage() {
    const { cartItems, addToCart, setIsSidebarOpen, toggleSidebar } = useCart();
    const { settings, cms } = useSettings();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const v2 = { ...(cms?.homepage_config || {}), ...(cms?.homepage_v2 || {}) };
    // Editor CMS simpan: marquee (array), tentangKami.teks, heroGrid, tentangKami.imej
    const marquee = Array.isArray(v2.marquee) ? v2.marquee
        : (v2.marqueeTeks || '').split('|').map(x => x.trim()).filter(Boolean);
    const aboutTeks = v2.aboutTeks || v2.tentangKami?.teks || '';
    const heroGrid = Array.isArray(v2.heroGrid) ? v2.heroGrid : [];
    const aboutImej = Array.isArray(v2.tentangKami?.imej) ? v2.tentangKami.imej : [];

    useEffect(() => {
        Promise.all([
            api.get('/api/v1/products?limit=100').catch(() => ({ data: [] })),
            api.get('/api/v1/categories').catch(() => ({ data: [] }))
        ]).then(([pRes, cRes]) => {
            const plist = Array.isArray(pRes.data) ? pRes.data : (pRes.data?.data || []);
            const clist = Array.isArray(cRes.data) ? cRes.data : (cRes.data?.data || []);
            if (Array.isArray(plist)) setProducts(plist.filter(p => p.aktif !== false));
            if (Array.isArray(clist)) setCategories(clist);
        });
    }, []);

    const featured = products.find(p => p.oneCikan || p.cokSatanlar)
        || products.find(p => p.slug === 'combo-5-item')
        || products[0];

    const handleAdd = (prod) => addToCart({
        id: prod.id, ad: prod.ad, fiyat: prod.indirimliFiyat || prod.fiyat,
        resimUrl: prod.resimUrl, secilenRenk: 'Standard', quantity: 1
    });

    const openCart = () => (typeof setIsSidebarOpen === 'function' ? setIsSidebarOpen(true) : toggleSidebar?.());
    const cartCount = cartItems.reduce((s, i) => s + (i.quantity || 1), 0);
    const siteName = settings?.siteAdi || "DIN'O EMPIRE";
    const phone = settings?.telefon || '016-6911020';

    return (
        <div className="min-h-screen" style={{ background: '#fff', fontFamily: "var(--kc-body)", overflowX: 'clip' }}>
            <SEO title={`${siteName} | Barangan Premium Terus Dari Kilang Kuala Ketil`}
                description="Produk berkualiti gred kilang, 100% halal, terus dari Kuala Ketil. Pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/" />

            <KkNavbar cartCount={cartCount} onCartClick={openCart} />
            <KkHero featured={featured} onAdd={handleAdd} v2={v2} heroGrid={heroGrid} />
            <KkTicker items={marquee} />
            <KkBelief beliefText={v2.beliefText} />
            <KkProducts products={products} categories={categories} onAdd={handleAdd} />
            <KkStats products={products} categories={categories} />
            <KkHeritage aboutTeks={aboutTeks} aboutImej={aboutImej} heroGrid={heroGrid} />
            <KkReviews />
            <KkFaq />
            <KkCta phone={phone} ctaPrimaryText={v2.ctaPrimaryText} />
            <KkFooter />
            <KkTabbar onOpenCart={openCart} cartCount={cartCount} />
        </div>
    );
}
