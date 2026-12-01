import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import SEO from '../components/SEO';
import api from '../lib/axios';
import {
    KkNavbar, KkHero, KkTicker, KkBelief, KkCategories, KkHeroes,
    KkAwards, KkBulk, KkHeritage, KkReviews, KkShops, KkFaq, KkCta, KkTabbar,
    KkMoments
} from '../components/home/kkclone';

export function EnterpriseHomePage() {
    const { cartItems, addToCart, setIsSidebarOpen, toggleSidebar } = useCart();
    const { cms } = useSettings();
    const [products, setProducts] = useState([]);

    useEffect(() => {
        api.get('/api/v1/products')
            .then(res => {
                const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
                if (Array.isArray(list)) setProducts(list);
            })
            .catch(() => {});
    }, []);

    const featured = products.find(p => p.slug === 'pek-kilang-dino-special')
        || (products[0])
        || { ad: "Pek Kilang DIN'O Special", indirimliFiyat: 28, fiyat: 35, resimUrl: '/kk/hero-family.webp' };

    const handleAdd = (prod) => addToCart({
        id: prod.id || 'featured', ad: prod.ad, fiyat: prod.indirimliFiyat || prod.fiyat,
        resimUrl: prod.resimUrl, secilenRenk: 'Standard', quantity: 1
    });

    const openCart = () => (typeof setIsSidebarOpen === 'function' ? setIsSidebarOpen(true) : toggleSidebar?.());
    const cartCount = cartItems.reduce((s, i) => s + (i.quantity || 1), 0);

    return (
        <div className="min-h-screen overflow-x-hidden" style={{ background: '#fff', fontFamily: "var(--kc-body)" }}>
            <SEO title="DIN'O EMPIRE | Barangan Premium Terus Dari Kilang Kuala Ketil"
                description="Produk berkualiti gred kilang, 100% halal, terus dari Kuala Ketil. Pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/" />

            <KkNavbar cartCount={cartCount} onCartClick={openCart} />
            <KkHero featured={featured} onAdd={handleAdd} />
            <KkTicker />
            <KkBelief />
            <KkCategories />
            <KkHeroes />
            <KkMoments />
            <KkAwards />
            <KkBulk />
            <KkHeritage />
            <KkReviews />
            <KkShops />
            <KkFaq />
            <KkCta />
            <KkTabbar onOpenCart={openCart} cartCount={cartCount} />
        </div>
    );
}
