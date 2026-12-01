import { ShoppingBag } from 'lucide-react';

export function KkHero({ featured, onAdd }) {
    const p = featured || { ad: "Tepung Din O", indirimliFiyat: 12.9, fiyat: 0, resimUrl: '' };
    return (
        <section className="kc-hero">
            <div className="kc-hero__copy">
                <p className="kc-lbl kc-rise">Produk segar harian · Terus dari kilang Kuala Ketil</p>
                <h1 className="kc-hero__title kc-rise kc-d1">
                    Barangan kilang, <span className="kc-script">mesti jadi.</span>
                </h1>
                <p className="kc-hero__sub kc-rise kc-d2">
                    Produk berkualiti gred kilang, 100% halal JAKIM, dihantar terus dari Kuala Ketil ke depan pintu anda. Jimat tanpa orang tengah.
                </p>
                <div className="kc-btns kc-rise kc-d3">
                    <button onClick={() => onAdd?.(p)} className="kc-btn kc-btn--primary">
                        <ShoppingBag size={16} /> Beli {p.ad}
                    </button>
                    <a href="#produk" className="kc-btn kc-btn--line">Lihat Semua Produk</a>
                </div>
            </div>
            {p.resimUrl && (
                <div className="kc-hero__photo">
                    <img src={p.resimUrl} alt={p.ad} loading="eager" />
                </div>
            )}
        </section>
    );
}
