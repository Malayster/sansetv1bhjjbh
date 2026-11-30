import { ShoppingBag } from 'lucide-react';

/**
 * Glass hero — split dua lajur: kiri teks + CTA, kanan kad produk kaca.
 * Design dari glassmorphism-rebuild.html.
 */
export function GlassHero({ products, heroGrid, onAdd }) {
    const featured = products.find(p => p.slug === 'pek-kilang-dino-special') || {
        ad: "Pek Kilang DIN'O Special",
        indirimliFiyat: 28.00,
        fiyat: 35.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg'
    };

    return (
        <div className="gl-wrap">
            <div className="gl-hero">
                <div>
                    <div className="gl-pill">✦ Produk segar harian · Terus dari kilang Kuala Ketil</div>
                    <h1 className="gl-h1">Kualiti kilang tanpa kompromi.</h1>
                    <p className="gl-hero-sub">Barangan terpilih gred eksklusif diproses bersih mengikut piawaian ketat Halal, terus dari kilang pengeluaran kami. Jimat sehingga 35% tanpa orang tengah, dihantar terus ke depan pintu rumah anda.</p>
                    <div className="gl-cta-row">
                        <a href="#produk" className="gl-btn gl-btn-primary">Lihat Semua Produk</a>
                        <a href="#kepercayaan" className="gl-btn gl-btn-ghost">Kenali Kami</a>
                    </div>
                </div>
                <div className="gl-glass gl-hero-card">
                    {featured.resimUrl && <img src={featured.resimUrl} alt={featured.ad} style={{ width: '100%', borderRadius: 16, marginBottom: 14 }} />}
                    <h3 style={{ color: '#fff', fontSize: '1.15rem' }}>{featured.ad}</h3>
                    <div className="gl-price">
                        RM {Number(featured.indirimliFiyat || featured.fiyat).toFixed(2)}
                        <s>RM {Number(featured.fiyat).toFixed(2)}</s>
                    </div>
                    <span className="gl-save-tag">Jimat 35% · Pilihan Pembeli</span>
                    <p style={{ color: 'var(--gl-muted)', fontSize: '.88rem', marginTop: 14 }}>Harga pengeluar terus dari kilang. Pos 24-48 jam ke seluruh Malaysia.</p>
                    <button onClick={() => onAdd(featured)} className="gl-btn gl-btn-primary" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}>
                        <ShoppingBag size={16} /> Tambah ke Troli
                    </button>
                </div>
            </div>
        </div>
    );
}
