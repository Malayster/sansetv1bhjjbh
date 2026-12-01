const CERTS = [
    { ci: '🕌', b: 'Halal JAKIM', s: 'Sijil rasmi' },
    { ci: '✅', b: 'ISO 22000', s: 'Keselamatan makanan' },
    { ci: '🛡️', b: 'HACCP', s: 'Proses' },
    { ci: '⚙️', b: 'GMP', s: 'Amalan kilang' },
    { ci: '🏅', b: 'MeSTI', s: 'Makanan selamat' },
    { ci: '📜', b: 'SSM', s: 'Berdaftar' }
];

export function KkAwards() {
    return (
        <section className="kc-sec kc-sec--cream" id="sijil">
            <div className="kc-in">
                <p className="kc-lbl">Anugerah &amp; persijilan</p>
                <h2 className="kc-h2">Malaysia percaya. Penghakiman bersetuju.</h2>
                <p className="kc-sub">Nombor yang bercakap untuk dirinya sendiri.</p>
                <dl className="kc-stats" style={{ marginTop: 32 }}>
                    <div><dt>pelanggan puas hati</dt><dd>15,000+</dd></div>
                    <div><dt>isi rumah Malaysia</dt><dd>1M+</dd></div>
                    <div><dt>tahun berkhidmat</dt><dd>5+</dd></div>
                </dl>
                <div className="kc-artgrid" style={{ marginTop: 40 }}>
                    {CERTS.map((c, i) => (
                        <div key={i} className="kc-art"><span className="ci">{c.ci}</span><b>{c.b}</b><small>{c.s}</small></div>
                    ))}
                </div>
            </div>
        </section>
    );
}
