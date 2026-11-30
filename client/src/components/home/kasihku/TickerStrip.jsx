/**
 * Ticker 52px — item berulang 4x, animasi marquee 40s, pause hover.
 */
export function TickerStrip({ items }) {
    const labels = items || ['Sentiasa Bersamamu', 'Sentiasa Jadi', '100% Halal Jakim', 'Terus Dari Kilang', 'Pos 24-48 Jam', 'Sejak 2020'];
    return (
        <section className="kk2-ticker">
            <div className="kk2-ticker__track">
                {[0, 1, 2, 3].map((copy) => (
                    <div key={copy} aria-hidden={copy > 0} className="kk2-ticker__seg">
                        {labels.map((t, i) => (
                            <span key={i} className="kk2-ticker__item">{t} <span className="kk2-ticker__dot">●</span></span>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}
