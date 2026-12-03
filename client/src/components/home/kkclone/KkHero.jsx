import { ShoppingBag } from 'lucide-react';

export function KkHero({ featured, onAdd, v2 = {}, heroGrid = [] }) {
    const p = featured || { ad: "Tepung Din O", indirimliFiyat: 12.9, fiyat: 0, resimUrl: '' };
    const heroImej = (heroGrid && heroGrid[0]?.img) ? heroGrid[0].img : p.resimUrl;
    const badge = v2.heroBadge || 'Produk segar harian · Terus dari kilang Kuala Ketil';
    const headline = v2.heroHeadline || 'Barangan kilang';
    const sub = v2.heroSubtitle || 'Produk berkualiti gred kilang, 100% halal JAKIM, dihantar terus dari Kuala Ketil ke depan pintu anda. Jimat tanpa orang tengah.';
    return (
        <section className="kc-hero">
            <div className="kc-hero__copy">
                <p className="kc-lbl kc-rise">{badge}</p>
                <h1 className="kc-hero__title kc-rise kc-d1">
                    {headline.split(' ').map((w, i, arr) => i === arr.length - 1 ? <span key={i} className="kc-script">{w}</span> : <span key={i}>{w} </span>)}
                </h1>
                <p className="kc-hero__sub kc-rise kc-d2">{sub}</p>
                <div className="kc-btns kc-rise kc-d3">
                    <button onClick={() => onAdd?.(p)} className="kc-btn kc-btn--primary">
                        <ShoppingBag size={16} /> Beli Sekarang
                    </button>
                    <a href="#produk" className="kc-btn kc-btn--line">Lihat Semua Produk</a>
                </div>
            </div>
            {(heroImej || p.resimUrl) && (
                <div className="kc-hero__photo">
                    <img src={heroImej || p.resimUrl} alt={p.ad} loading="eager" />
                </div>
            )}
        </section>
    );
}
