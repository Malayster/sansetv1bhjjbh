import { ShoppingBag } from 'lucide-react';

/**
 * Glass produk grid — 3 kad produk terlaris.
 */
export function GlassProducts({ products, onAdd }) {
    const fallbacks = [
        { id: 'f1', ad: "Pek Kilang DIN'O Special", indirimliFiyat: 28, thumb: '📦' },
        { id: 'f2', ad: "Pek Keluarga DIN'O EMPIRE", indirimliFiyat: 50, thumb: '👨‍👩‍👧‍👦' },
        { id: 'f3', ad: "T-Shirt Rasmi DIN'O EMPIRE", indirimliFiyat: 39, thumb: '👕' }
    ];
    const list = products.filter(p => p.aktif !== false).slice(0, 3);
    const display = list.length >= 3 ? list : fallbacks;

    return (
        <div className="gl-wrap">
            <section id="produk" style={{ padding: '70px 0' }}>
                <div className="gl-kicker">Cari kegemaran anda</div>
                <h2 className="gl-h2">Terlaris di kilang.</h2>
                <p className="gl-sub">Paling digemari oleh pembeli seluruh Malaysia.</p>
                <div className="gl-prod-grid">
                    {display.map((p) => (
                        <div key={p.id} className="gl-glass gl-prod">
                            <div className="thumb">
                                {p.resimUrl ? <img src={p.resimUrl} alt={p.ad} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 16 }} /> : (p.thumb || '📦')}
                            </div>
                            <span className="tag">DIN'O</span>
                            <h3>{p.ad}</h3>
                            <div className="prow">
                                <span className="gl-price" style={{ fontSize: '1.3rem' }}>RM {Number(p.indirimliFiyat || p.fiyat).toFixed(2)}</span>
                                <button className="gl-add" onClick={() => onAdd(p)}>+ Tambah</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
