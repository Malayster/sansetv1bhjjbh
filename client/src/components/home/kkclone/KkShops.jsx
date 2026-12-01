const SHOPS = [
    { b: 'Kedai Online', s: 'Dihantar ke depan pintu' },
    { b: 'Shopee', s: 'Store rasmi' },
    { b: 'Lazada', s: 'Store rasmi' },
    { b: 'TikTok Shop', s: '@dinoempire' }
];
export function KkShops() {
    return (
        <section className="kc-sec kc-sec--cream">
            <div className="kc-in">
                <p className="kc-lbl">Ada di mana-mana</p>
                <h2 className="kc-h2">Di mana nak beli DIN'O EMPIRE</h2>
                <div className="kc-shop-grid" style={{ marginTop: 28 }}>
                    {SHOPS.map((s, i) => (
                        <div key={i} className="kc-shop"><b>{s.b}</b><small>{s.s}</small></div>
                    ))}
                </div>
            </div>
        </section>
    );
}
