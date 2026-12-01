import { ShoppingBag, ArrowRight } from 'lucide-react';

/**
 * Produk sebenar — senarai dari DB (bukan dummy).
 * Kategori sebenar + semua produk aktif dengan gambar CDN.
 */
export function KkProducts({ products = [], onAdd }) {
    return (
        <section className="kc-sec kc-sec--white" id="produk">
            <div className="kc-in">
                <p className="kc-lbl">Terlaris di kilang</p>
                <h2 className="kc-h2">Produk kami.</h2>
                <p className="kc-sub">Semua produk, terus dari kilang — harga pengeluar tanpa orang tengah.</p>

                <div className="kc-prod-grid" style={{ marginTop: 28 }}>
                    {products.length === 0 ? (
                        <p style={{ color: 'var(--kc-muted)' }}>Memuatkan produk...</p>
                    ) : products.map((p) => (
                        <div key={p.id} className="kc-prod">
                            <div className="kc-prod__img">
                                <img src={p.resimUrl} alt={p.ad} loading="lazy" />
                                {p.indirimliFiyat && p.fiyat && p.indirimliFiyat < p.fiyat && (
                                    <span className="kc-prod__tag">Jimat</span>
                                )}
                            </div>
                            <div className="kc-prod__body">
                                <b>{p.ad}</b>
                                <small>{p.kategori?.ad || 'Produk kilang'}</small>
                                <div className="kc-prod__price">
                                    RM {Number(p.indirimliFiyat || p.fiyat).toFixed(2)}
                                    {p.indirimliFiyat && p.fiyat && p.indirimliFiyat < p.fiyat && (
                                        <s>RM {Number(p.fiyat).toFixed(2)}</s>
                                    )}
                                </div>
                                <button className="kc-btn kc-btn--primary" onClick={() => onAdd(p)}>
                                    <ShoppingBag size={15} /> Tambah
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
