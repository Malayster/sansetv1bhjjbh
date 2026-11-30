import { useEffect, useRef, useState } from 'react';

/**
 * Glass stats + sijil grid — nombor count-up bila masuk viewport.
 */
export function GlassStats({ stats, certs }) {
    const statList = stats || [
        { n: 2000, suf: '+', lbl: 'pesanan diproses' },
        { n: 100, suf: '%', lbl: 'Halal & bersih' },
        { n: 5, suf: '+', lbl: 'tahun berkhidmat' }
    ];
    const certList = certs || [
        { ci: '🕌', b: 'Halal JAKIM', s: 'Sijil rasmi' },
        { ci: '✅', b: 'ISO 22000', s: 'Keselamatan makanan' },
        { ci: '🛡️', b: 'HACCP', s: 'Piawaian proses' },
        { ci: '⚙️', b: 'GMP', s: 'Amalan pengilangan' },
        { ci: '🏅', b: 'MeSTI', s: 'Sijil makanan selamat' },
        { ci: '📜', b: 'Pendaftaran SSM', s: 'Enterprise berdaftar' },
        { ci: '🏭', b: 'Sijil Simpanan Makanan', s: 'Kilang berlesen' }
    ];

    const numRefs = useRef([]);
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (done) return;
        const io = new IntersectionObserver((es) => {
            es.forEach(e => {
                if (!e.isIntersecting) return;
                const el = e.target;
                const end = +el.dataset.count;
                const suf = el.dataset.suffix || '+';
                let start = null;
                const step = (ts) => {
                    if (!start) start = ts;
                    const p = Math.min((ts - start) / 1400, 1);
                    el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString('ms-MY') + (p === 1 ? suf : '');
                    if (p < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
                io.unobserve(el);
            });
        }, { threshold: .5 });
        numRefs.current.forEach(el => el && io.observe(el));
        setDone(true);
        return () => io.disconnect();
    }, [done]);

    return (
        <div className="gl-wrap">
            <section style={{ padding: '70px 0' }}>
                <div className="gl-kicker">Anugerah &amp; persijilan</div>
                <h2 className="gl-h2">Pembeli percaya.<br />Penghakiman bersetuju.</h2>
                <p className="gl-sub">Nombor yang bercakap untuk dirinya sendiri.</p>
                <div className="gl-stats">
                    {statList.map((s, i) => (
                        <div key={i} className="gl-glass gl-stat">
                            <div className="num" data-count={s.n} data-suffix={s.suf} ref={(el) => { numRefs.current[i] = el; }}>0</div>
                            <div className="lbl">{s.lbl}</div>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: 56 }}>
                    <div className="gl-kicker">Baik untuk tahu</div>
                    <h2 className="gl-h2">Berlesen &amp; berdaftar.</h2>
                    <p className="gl-sub">Setiap proses di kilang kami dipantau mengikut piawaian nasional dan antarabangsa.</p>
                    <div className="gl-cert-grid">
                        {certList.map((c, i) => (
                            <div key={i} className="gl-glass gl-cert">
                                <span className="ci">{c.ci}</span>
                                <div><b>{c.b}</b><small>{c.s}</small></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
