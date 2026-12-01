import { ArrowRight } from 'lucide-react';

const CATS = [
    { nama: 'Pek Kilang', desc: 'Harga pengeluar, jimat 35%', img: '/kk/card-1.webp' },
    { nama: 'Pek Keluarga', desc: 'Saiz besar seisi keluarga', img: '/kk/card-2.webp' },
    { nama: 'Pemakanan Seharian', desc: 'Tepung, kanji & gula', img: '/kk/card-3.webp' }
];

export function KkCategories({ onGo }) {
    return (
        <section className="kc-sec kc-sec--white" id="produk">
            <div className="kc-in">
                <p className="kc-lbl">Shop by category</p>
                <h2 className="kc-h2">300+ produk. Cari milik anda.</h2>
                <p className="kc-sub">Semua produk — daripada keperluan seharian hingga bahan perisa.</p>
                <ul className="kc-cats" style={{ marginTop: 28, marginBottom: 0 }}>
                    {CATS.map((c, i) => (
                        <li key={i}>
                            <button className="kc-cat" onClick={() => onGo?.('#produk')}>
                                <span className="kc-cat__img"><img src={c.img} alt={c.nama} /></span>
                                <span className="kc-cat__txt">
                                    <b>{c.nama}</b>
                                    <small>{c.desc}</small>
                                </span>
                                <span className="kc-cat__go">Terokai <ArrowRight size={14} /></span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
