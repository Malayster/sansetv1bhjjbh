/**
 * FAQ — accordion `<details>` 5 soalan, latar grey.
 */
export function FaqAccordion({ faq = [] }) {
    return (
        <section className="kk2-sec kk2-sec--grey">
            <div className="kk2-in" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div>
                    <p className="kk2-lbl">Baik untuk tahu</p>
                    <h2 className="kk2-h2" style={{ fontSize: 'clamp(1.5rem,3vw,2.25rem)' }}>Soalan yang sering ditanya</h2>
                </div>
                <div className="kk2-faq">
                    {faq.map((f, i) => (
                        <details key={i} className="kk2-faq__item">
                            <summary>{f.q}</summary>
                            <p>{f.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
