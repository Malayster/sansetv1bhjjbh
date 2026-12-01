export function KkHeritage({ aboutTeks, aboutImej = [] }) {
    return (
        <section className="kc-sec kc-sec--white" id="perjalanan">
            <div className="kc-in">
                <p className="kc-lbl">Perjalanan Kami</p>
                <h2 className="kc-h2">Sejak 2020. Akar Malaysia, peluang baharu.</h2>
                <p className="kc-sub">{aboutTeks || 'Kilang yang sama, janji yang sama. Sentiasa Bersamamu.'}</p>
                {aboutImej.length > 0 && (
                    <div style={{ marginTop: 15, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12 }}>
                        {aboutImej.map((src, i) => (
                            <img key={i} src={src} alt="" loading="lazy" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 12 }} />
                        ))}
                    </div>
                )}
                <div style={{ marginTop: 15, display: 'grid', gap: 15 }}>
                    {['2020 · Mula beroperasi di Kuala Ketil', '2022 · Pek Keluarga diperkenalkan', '2024 · Merch rasmi & kedai dalam talian'].map((t, i) => (
                        <div key={i} className="kc-art" style={{ flexDirection: 'row', justifyContent: 'flex-start', textAlign: 'left' }}><b>{t}</b></div>
                    ))}
                </div>
            </div>
        </section>
    );
}
