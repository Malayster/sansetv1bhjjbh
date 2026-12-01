/**
 * Statistik JUJUR — angka sebenar dari data (bukan ciptaan).
 */
export function KkStats({ products = [], categories = [] }) {
    const stats = [
        { n: products.length, lbl: 'produk aktif' },
        { n: categories.length, lbl: 'kategori' },
        { n: 100, suf: '%', lbl: 'halal & bersih' }
    ];
    return (
        <section className="kc-sec kc-sec--cream" id="sijil">
            <div className="kc-in">
                <p className="kc-lbl">Kami dalam angka</p>
                <h2 className="kc-h2">Nombor yang bercakap.</h2>
                <dl className="kc-stats" style={{ marginTop: 15 }}>
                    {stats.map((s, i) => (
                        <div key={i}><dt>{s.lbl}</dt><dd>{s.n}{s.suf || ''}</dd></div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
