/**
 * Glass marquee — tagline bergerak tak berhenti.
 */
export function GlassMarquee({ items }) {
    const labels = items || ['Sentiasa Bersamamu', 'Sentiasa Jadi', '100% Halal Jakim', 'Terus Dari Kilang', 'Pos 24-48 Jam', 'Sejak 2020'];
    const half = labels.map((i, k) => (<span key={k}>{i}</span>) && <span key={'s' + k}>{i}</span>);
    return (
        <div className="gl-marquee">
            <div className="gl-track">
                {labels.map((t, i) => (
                    <span key={'a' + i} style={{ display: 'inline-flex' }}>{t}<b>●</b></span>
                ))}
                {labels.map((t, i) => (
                    <span key={'b' + i} aria-hidden="true" style={{ display: 'inline-flex' }}>{t}<b>●</b></span>
                ))}
            </div>
        </div>
    );
}
