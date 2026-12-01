const DEF = ['Sentiasa Bersamamu', 'Sentiasa Jadi', '100% Halal Jakim', 'Terus Dari Kilang', 'Rangup Dikemas', 'Sejak 2020'];

export function KkTicker({ items }) {
    const ITEMS = (items && items.length) ? items : DEF;
    return (
        <div className="kc-ticker" aria-hidden="true">
            <div className="kc-ticker__track">
                {[0,1,2,3].map(n => (
                    <div key={n} className="kc-ticker__seg">
                        {ITEMS.map((t, i) => (
                            <span key={i} className="kc-ticker__item">{t} <span className="kc-ticker__dot">●</span></span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
