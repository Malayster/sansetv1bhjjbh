/**
 * Glass timeline — garisan vertikal gradient + titik bercahaya.
 */
export function GlassTimeline({ timeline = [] }) {
    return (
        <div className="gl-wrap">
            <section id="perjalanan" style={{ padding: '70px 0' }}>
                <div className="gl-kicker">Tentang kami</div>
                <h2 className="gl-h2">Kilang kami, janji kami.</h2>
                <p className="gl-sub">Sejak 2020. Sentiasa Bersamamu · Always In Our Life. Akar kilang, peluang baharu — kilang yang sama, janji yang sama.</p>
                <div className="gl-timeline">
                    {timeline.map((t, i) => (
                        <div key={i} className="gl-glass gl-tl">
                            <div className="yr">{t.yr}</div>
                            <h3>{t.t}</h3>
                            <p>{t.b}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
