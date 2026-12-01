export function KkCta({ ctaPrimaryText }) {
    return (
        <section className="kc-cta">
            <p className="kc-lbl">Memasak &amp; membakar jadi mudah</p>
            <h2 className="kc-h2">Belum pernah cuba? <span className="kc-script" style={{ fontFamily: 'var(--kc-script)', color: 'var(--kc-red)' }}>Sentiasa Jadi.</span></h2>
            <div className="kc-btns" style={{ marginTop: 15 }}>
                <a href="#produk" className="kc-btn kc-btn--primary">{ctaPrimaryText || 'Belanja Sekarang'}</a>
                <a href="#faq" className="kc-btn kc-btn--line">Soalan Lazim</a>
            </div>
        </section>
    );
}
