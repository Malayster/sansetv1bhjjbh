/**
 * Trust / Awards — stats + emblem grid + bar persijilan.
 */
export function TrustAwards({ stats = [], anugerah = [] }) {
    return (
        <section className="kk2-sec kk2-sec--white">
            <div className="kk2-in">
                <div style={{ textAlign: 'center' }}>
                    <p className="kk2-lbl" style={{ display: 'block', marginBottom: 8 }}>Anugerah &amp; Persijilan</p>
                    <h2 className="kk2-h2">Pembeli percaya.<br />Penghakiman bersetuju.</h2>
                </div>
                <dl className="kk2-stats" style={{ marginTop: 28 }}>
                    {stats.map((s, i) => (
                        <div key={i}><dd>{s.n}</dd><dt>{s.t}</dt></div>
                    ))}
                </dl>
                <ul className="kk2-awards">
                    {anugerah.map((a, i) => (
                        <li key={i} className="kk2-reveal">
                            <span className="kk2-awards__emblem" aria-hidden="true">{a.e}</span>
                            <b>{a.b}</b>
                            <span>{a.s}</span>
                        </li>
                    ))}
                </ul>
                <ul className="kk2-certs">
                    {['Halal JAKIM', 'ISO 22000', 'HACCP', 'GMP', 'MeSTI'].map((c) => (
                        <li key={c}>{c}</li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
