export function KkTabbar({ onOpenCart, cartCount = 0 }) {
    const tabs = [
        { label: 'Utama', path: '/' },
        { label: 'Kedai', path: '/kedai' },
        { label: 'Bina Box', path: '/bina-box' },
        { label: 'Jejak', path: '/jejak-pesanan' }
    ];
    return (
        <nav className="kc-tabbar" aria-label="Navigasi pantas">
            {tabs.map(t => <a key={t.path} href={t.path} className="kc-tab">{t.label}</a>)}
            <button className="kc-tab" onClick={onOpenCart}>Troli{cartCount > 0 ? ` (${cartCount})` : ''}</button>
        </nav>
    );
}
