import { ArrowRight } from 'lucide-react';

const CARDS = [
    { badge: 'Pek Kilang · Jemput', title: 'Jimat', script: 'Jadi.', line: 'Harga pengeluar tanpa orang tengah, jimat sehingga 35%.', img: '/kk/card-1.webp' },
    { badge: 'Pek Keluarga · Selepas', title: 'Bersama', script: 'Jadi.', line: 'Saiz besar seisi keluarga, kongsi lebih jimat lebih.', img: '/kk/card-2.webp' },
    { badge: 'Keperluan Dapur · Setiap Hari', title: 'Sedap', script: 'Jadi.', line: 'Tepung, kanji dan gula untuk masakan harian.', img: '/kk/card-3.webp' }
];

export function KkHeroes({ onGo }) {
    return (
        <section className="kc-sec kc-sec--white" style={{ paddingTop: 0 }}>
            <div className="kc-in">
                <div className="kc-heroes__grid kc-fan" style={{ margin: 0 }}>
                    {CARDS.map((c, i) => (
                        <a key={i} href="#produk" onClick={(e) => { e.preventDefault(); onGo?.('#produk'); }} className="kc-hcard kc-reveal">
                            <img src={c.img} alt={c.title} loading="lazy" />
                            <span className="kc-hcard__body">
                                <span className="kc-hcard__badge">{c.badge}</span>
                                <span className="kc-hcard__title">{c.title} <span className="kc-script">{c.script}</span></span>
                                <span className="kc-hcard__line">{c.line}</span>
                                <span className="kc-hcard__more">Terokai <ArrowRight size={14} /></span>
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
