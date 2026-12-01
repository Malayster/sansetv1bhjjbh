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
    const { settings } = useSettings();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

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
        <div className="min-h-screen overflow-x-hidden" style={{ background: '#fff', fontFamily: "var(--kc-body)" }}>
            <SEO title={`${siteName} | Barangan Premium Terus Dari Kilang Kuala Ketil`}
                description="Produk berkualiti gred kilang, 100% halal, terus dari Kuala Ketil. Pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/" />

            <KkNavbar cartCount={cartCount} onCartClick={openCart} />
            <KkHero featured={featured} onAdd={handleAdd} />
            <KkTicker />
            <KkBelief />
            <KkProducts products={products} categories={categories} onAdd={handleAdd} />
            <KkStats products={products} categories={categories} />
            <KkHeritage />
            <KkReviews />
            <KkFaq />
            <KkCta phone={phone} />
            <KkFooter />
            <KkTabbar onOpenCart={openCart} cartCount={cartCount} />
        </div>
    );
}
