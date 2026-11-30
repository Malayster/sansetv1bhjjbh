/**
 * Glass value cards — 3 kad "Sentiasa Jadi" (Terus Kilang, Halal, Pos).
 */
export function GlassValue() {
    const cards = [
        { ico: '🏭', h: 'Terus Dari Kilang', p: 'Harga pengeluar tanpa orang tengah, diproses di kilang kami sendiri di Kuala Ketil, Kedah.' },
        { ico: '🕌', h: '100% Halal JAKIM', p: 'Diproses bersih mengikut piawaian ketat Halal dengan sijil rasmi JAKIM.' },
        { ico: '🚚', h: 'Pos 24-48 Jam', p: 'Penghantaran pantas ke seluruh Malaysia melalui kurier berdaftar, nombor penjejakan terus ke telefon anda.' }
    ];
    return (
        <div className="gl-wrap">
            <section id="kepercayaan" style={{ padding: '70px 0' }}>
                <div className="gl-kicker">Kepercayaan kami</div>
                <h2 className="gl-h2">Sentiasa Jadi.</h2>
                <p className="gl-sub">Dengan mudah, dengan segar, dengan halal, dengan cepat &amp; sentiasa juara. Tiada siapa lahir sebagai pakar — kami buang teka-teki pembelian berkualiti, anda ambil pujian sahaja.</p>
                <div className="gl-grid3">
                    {cards.map((c, i) => (
                        <div key={i} className="gl-glass gl-vcard">
                            <div className="ico">{c.ico}</div>
                            <h3>{c.h}</h3>
                            <p>{c.p}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
