import { useNavigate } from 'react-router-dom';

/**
 * B2B — "Untuk pelanggan anda", segmen + ticks + CTA, latar biru gelap.
 */
export function BulkSection({ segmen = [] }) {
    const navigate = useNavigate();
    return (
        <section className="kk2-sec kk2-sec--blue">
            <div className="kk2-in">
                <div style={{ maxWidth: '42rem' }}>
                    <p className="kk2-lbl kk2-lbl--yellow">Pesanan Borong · Jimat Lebih</p>
                    <h2 className="kk2-h2">Untuk pelanggan anda.<br />Bukan sekadar untuk anda.</h2>
                    <p className="kk2-lede">Hasil sama setiap batch. Pek borong untuk dapur yang sibuk dan peniaga yang mahu jimat.</p>
                </div>
                <ul className="kk2-segs">
                    {segmen.map((s, i) => (
                        <li key={i}><div className="kk2-seg"><b>{s.b}</b><span>{s.s}</span></div></li>
                    ))}
                </ul>
                <div className="kk2-fs__foot">
                    <ul className="kk2-ticks">
                        <li>Pek borong untuk dapur &amp; gerai</li>
                        <li>Halal JAKIM, dibuat di Malaysia</li>
                        <li>Balasan dalam 3 hari bekerja</li>
                    </ul>
                    <div className="kk2-btns" style={{ justifyContent: 'flex-start' }}>
                        <button onClick={() => navigate('/hubungi')} className="kk2-btn kk2-btn--yellow">Hantar Pertanyaan Borong</button>
                    </div>
                </div>
            </div>
        </section>
    );
}
