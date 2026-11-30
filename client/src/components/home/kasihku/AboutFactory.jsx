/**
 * Tentang Kami — seksyen tentang kilang dengan sehingga 3 imej
 * (diupload ke R2 melalui CMS `homepage_v2.tentangKami`).
 * Struktur: { tajuk, teks, imej: [url1, url2, url3] }
 */
export function AboutFactory({ tentangKami }) {
    const data = tentangKami || {};
    const imej = (Array.isArray(data.imej) ? data.imej : []).filter(Boolean).slice(0, 3);

    return (
        <section className="kk2-sec kk2-sec--white" id="tentang-kami">
            <div className="kk2-in">
                <div style={{ textAlign: 'center', maxWidth: '42rem', margin: '0 auto 32px' }}>
                    <p className="kk2-lbl" style={{ display: 'block', marginBottom: 8 }}>Tentang Kami</p>
                    <h2 className="kk2-h2">{data.tajuk || 'Kilang kami, janji kami.'}</h2>
                    {data.teks && <p className="kk2-lede" style={{ margin: '12px auto 0' }}>{data.teks}</p>}
                </div>

                {imej.length > 0 && (
                    <div className="kk2-aboutgrid">
                        {imej.map((url, i) => (
                            <div key={i} className={`kk2-aboutgrid__cell ${imej.length === 1 ? 'kk2-aboutgrid__cell--solo' : ''}`}>
                                <img src={url} alt={`Imej kilang ${i + 1}`} loading="lazy" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
