const REVS = [
    '“Hasilnya sangat puas hati… semua puji kek sedap.” — Pek Kilang',
    '“Dadih dia sedap, lembut je cair dalam mulut.” — Pek Keluarga',
    '“Janji sampai cepat, packing kemas.” — Merch Rasmi'
];
export function KkReviews() {
    return (
        <section className="kc-sec kc-sec--gold">
            <div className="kc-in">
                <p className="kc-lbl">Hear it from our customers</p>
                <h2 className="kc-h2">Love, #DINOFamily</h2>
                <p className="kc-sub">Ulasan 5-bintang daripada pelanggan kami.</p>
                <div className="kc-ticker kc-revmarq" style={{ background: 'transparent', color: 'var(--kc-ink)' }}>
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
