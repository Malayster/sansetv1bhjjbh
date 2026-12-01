export function KkTabbar({ onOpenCart, cartCount = 0 }) {
    const tabs = [
        { label: 'Utama', path: '/', icon: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /> },
        { label: 'Kedai', path: '/kedai', icon: <><path d="M6 2h12l2 6H4z" /><path d="M4 8v12h16V8" /><path d="M9 21V11h6v10" /></> },
        { label: 'Bina Box', path: '/bina-box', icon: <><path d="M21 8V7l-9-5-9 5v1l9 5 9-5z" /><path d="M3 7v10l9 5 9-5V7" /><path d="M12 12v10" /></> },
        { label: 'Jejak', path: '/jejak-pesanan', icon: <><path d="M4 4h16v16H4z" /><path d="M8 8h8v8H8z" /></> }
    ];
    return (
        <nav className="kc-tabbar" aria-label="Navigasi pantas">
            {tabs.map(t => (
                <a key={t.path} href={t.path} className="kc-tab">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>
                    <span>{t.label}</span>
                </a>
            ))}
            <button className="kc-tab" onClick={onOpenCart}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="17" cy="20" r="1.2" /></svg>
                <span>Troli</span>
                {cartCount > 0 && <b className="kc-tab__count">{cartCount}</b>}
            </button>
        </nav>
    );
}
