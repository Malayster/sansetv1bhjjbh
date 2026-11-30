import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';


/**
 * Best sellers — 4 kad produk, latar grey + ghost text "LARIS".
 */
export function BestSellers({ products, fallbackProducts = [], onAdd }) {
    const list = products.filter(p => p.aktif !== false).slice(0, 4);
    const display = list.length >= 4 ? list : fallbackProducts.slice(0, 4);

    return (
        <section className="kk2-sec kk2-sec--grey kk2-sec--ghost" data-ghost="LARIS">
            <div className="kk2-in">
                <div className="kk2-head">
                    <div>
                        <p className="kk2-lbl">Paling Digemari</p>
                        <h2 className="kk2-h2">Terlaris di kilang.</h2>
                    </div>
                    <Link to="/kedai" className="kk2-link">Semua Produk</Link>
                </div>
                <ul className="kk2-bestsell">
                    {display.map((p) => (
                        <li key={p.id} className="kk2-bscard">
                            <div className="kk2-bscard__img">
                                <img src={p.resimUrl} alt={p.ad} loading="lazy" />
                            </div>
                            <h3 className="kk2-bscard__name">
                                <span className="kk2-bscard__brand">DIN'O</span>
                                {p.ad}
                            </h3>
                            <span className="kk2-bscard__price">
                                RM {Number(p.indirimliFiyat || p.fiyat || 0).toFixed(2)}
                            </span>
                            <button onClick={() => onAdd(p, 1)} className="kk2-btn kk2-btn--red" style={{ minHeight: 44, fontSize: '.8125rem', width: '100%' }}>
                                <ShoppingBag className="w-4 h-4" />
                                <span>Tambah Troli</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
