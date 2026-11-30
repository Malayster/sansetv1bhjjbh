/**
 * Glass FAQ — accordion details gaya kaca.
 */
export function GlassFaq({ faq = [] }) {
    return (
        <div className="gl-wrap">
            <section id="faq" style={{ padding: '70px 0' }}>
                <div className="gl-kicker">Beg beli-belah anda, soalan anda</div>
                <h2 className="gl-h2">Soalan yang sering ditanya</h2>
                <p className="gl-sub">Belum jumpa jawapan? Hubungi kami terus melalui WhatsApp.</p>
                <div className="gl-faq">
                    {faq.map((f, i) => (
                        <details key={i} className="gl-glass">
                            <summary>{f.q}</summary>
                            <p>{f.a}</p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}
