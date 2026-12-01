import { ShoppingBag } from 'lucide-react';

export function KkHero({ featured, onAdd }) {
    const p = featured || { ad: "Pek Kilang DIN'O Special", indirimliFiyat: 28, fiyat: 35, resimUrl: '/kk/hero-family.webp' };
    return (
        <section className="kc-hero">
            <div className="kc-hero__copy">
                <p className="kc-lbl kc-rise">Halal baking &amp; cooking ingredients</p>
                <h1 className="kc-hero__title kc-rise kc-d1">
                    Kalau DIN'O Empire, <span className="kc-script">mesti jadi.</span>
                </h1>
                <p className="kc-hero__sub kc-rise kc-d2">
                    Halal ingredients Malaysian kitchens have trusted. Produk berkualiti gred kilang, 100% halal, terus dari Kuala Ketil.
                </p>
                <div className="kc-btns kc-rise kc-d3">
                    <a href="#produk" className="kc-btn kc-btn--primary">Lihat Semua Produk</a>
                    <a href="#peringkat" className="kc-btn kc-btn--line">Beli Borong</a>
                </div>
            </div>
            <div className="kc-hero__photo">
                <img src={p.resimUrl} alt={p.ad} loading="eager" />
            </div>
        </section>
    );
}
