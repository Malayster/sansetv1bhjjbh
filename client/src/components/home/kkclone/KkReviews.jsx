const DEF_REVS = [
    '“Hasilnya sangat puas hati… semua puji kek sedap.” — Pek Kilang',
    '“Dadih dia sedap, lembut je cair dalam mulut.” — Pek Keluarga',
    '“Janji sampai cepat, packing kemas.” — Merch Rasmi'
];
export function KkReviews({ reviews }) {
    const REVS = (reviews && reviews.length) ? reviews : DEF_REVS;
    return (
        <section className="kc-sec kc-sec--gold">
            <div className="kc-in">
                <p className="kc-lbl">Ulasan pelanggan kami</p>
                <h2 className="kc-h2">Kata pembeli #DINOFamily</h2>
                <p className="kc-sub">Kepuasan pelanggan adalah keutamaan kami.</p>
                <div className="kc-reviewmarq">
                    <div className="kc-ticker__track" style={{ color: 'var(--kc-ink)' }}>
                        {[0,1].map(n => (
                            <span key={n} className="kc-ticker__seg">{REVS.map((r, i) => <span key={i} className="kc-ticker__item">{r} <span className="kc-ticker__dot">★</span></span>)}</span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
