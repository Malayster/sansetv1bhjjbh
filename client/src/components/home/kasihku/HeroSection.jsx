import { ShoppingBag } from 'lucide-react';

/**
 * Hero — klon Kasihku: putih, center, badge + tajuk besar + sub + 2 CTA
 * + grid imej kecil di bawah (heroGrid dari CMS, fallback produk).
 */
export function HeroSection({ heroHeadline, heroSubtitle, heroBadge, ctaPrimary, heroGrid, featuredProduct, onAdd }) {
    // Grid imej hero: CMS homepage_v2.heroGrid [{img, alt, wide?}]
    // fallback: gambar produk flagship sahaja (sel wide)
    const cells = (Array.isArray(heroGrid) && heroGrid.length > 0)
        ? heroGrid
        : [{ img: featuredProduct.resimUrl, alt: featuredProduct.ad, wide: true }];

    return (
        <section className="kk2-hero">
            <div className="kk2-hero__copy">
                <p className="kk2-lbl kk2-rise">{heroBadge || 'PRODUK SEGAR HARIAN: TERUS DARI KILANG KUALA KETIL'}</p>
                <h1 className="kk2-hero__title kk2-rise kk2-d1">
                    {(heroHeadline || 'Kualiti kilang tanpa kompromi.').split(' ').map((w, i, arr) =>
                        i === arr.length - 1 ? <span key={i} className="kk2-script">{w}</span> : `${w} `
                    )}
                </h1>
                {heroSubtitle && <p className="kk2-hero__sub kk2-rise kk2-d2">{heroSubtitle}</p>}
                <div className="kk2-btns kk2-rise kk2-d3">
                    <button onClick={() => onAdd(featuredProduct)} className="kk2-btn kk2-btn--primary">
                        <ShoppingBag className="w-4 h-4" />
                        <span>{ctaPrimary || 'Beli Sekarang'}</span>
                    </button>
                    <a href="#terlaris" className="kk2-btn kk2-btn--line">Lihat Semua Produk</a>
                </div>
            </div>

            <div className="kk2-hero__photo">
                <img src={featuredProduct.resimUrl} alt={featuredProduct.ad} loading="eager" />
                <div className="kk2-floatcard">
                    <div className="kk2-floatcard__img"><img src={featuredProduct.resimUrl} alt="" loading="lazy" /></div>
                    <div className="kk2-minw0">
                        <span className="kk2-lbl">Jimat 35% • Pilihan Pembeli</span>
                        <h3 className="kk2-card__title">{featuredProduct.ad}</h3>
                        <div className="kk2-price-row">
                            <span className="kk2-price">RM {Number(featuredProduct.indirimliFiyat || featuredProduct.fiyat || 0).toFixed(2)}</span>
                            <span className="kk2-price-old">RM {Number(featuredProduct.fiyat || 0).toFixed(2)}</span>
                        </div>
                    </div>
                    <button onClick={() => onAdd(featuredProduct)} className="kk2-btn kk2-btn--primary" style={{ minWidth: 0, padding: '12px 14px' }} title="Tambah ke troli">
                        <ShoppingBag className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Grid imej hero (baharu) — semua sel dari CMS */}
            <div className="kk2-herogrid" aria-label="Galeri hero">
                {cells.map((c, i) => (
                    <div key={i} className={`kk2-herogrid__cell ${c.wide ? 'kk2-herogrid__cell--wide' : ''}`}>
                        <img src={c.img} alt={c.alt || ''} loading="lazy" />
                    </div>
                ))}
            </div>
        </section>
    );
}
