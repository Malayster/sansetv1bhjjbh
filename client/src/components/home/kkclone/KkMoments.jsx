const MOMS = [
    { b: 'Makan Keluarga', em: 'Rendang Tok · Ayam Berempah', img: '/kk/moment-1.webp' },
    { b: 'Hari Raya & Perayaan', em: 'Kek Kukus · Tart Nenas', img: '/kk/moment-2.webp' },
    { b: 'Resipi Pantas', em: 'Puding Roti · Jelly Cawan', img: '/kk/moment-3.webp' },
    { b: 'Untuk Dijual', em: 'Chicken Popcorn · Jelly Cups', img: '/kk/moment-4.webp' }
];
export function KkMoments() {
    return (
        <section className="kc-sec kc-sec--cream">
            <div className="kc-in">
                <p className="kc-lbl">For the moments that matter</p>
                <h2 className="kc-h2">Makanan harian. Momen berbaloi dikongsi.</h2>
                <p className="kc-sub">Apa anda masak hari ini? Pilih momen, dapat resipi & semua bahan.</p>
                <div className="kc-mom-grid" style={{ marginTop: 28 }}>
                    {MOMS.map((m, i) => (
                        <a key={i} href="#produk" className="kc-mom" onClick={(e) => e.preventDefault()}>
                            <img src={m.img} alt={m.b} loading="lazy" />
                            <span className="kc-mom__body"><b>{m.b}</b><em>{m.em}</em></span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
