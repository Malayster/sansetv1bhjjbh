import { useNavigate } from 'react-router-dom';

/**
 * Tabbar mobile glass — 5 tab tetap bawah, gelap kaca sepadan tema.
 * Telefon sahaja (<768px). Guna lucide SVG inline (tiada dependency emoji).
 */
export function GlassTabbar({ cartCount = 0, onOpenCart }) {
    const navigate = useNavigate();
    const tabs = [
        { label: 'Utama', path: '/', icon: 'home' },
        { label: 'Kedai', path: '/kedai', icon: 'shop' },
        { label: 'Bina Box', path: '/bina-box', icon: 'box' },
        { label: 'Jejak', path: '/jejak-pesanan', icon: 'track' }
    ];
    return (
        <nav className="gl-tabbar" aria-label="Navigasi pantas">
            {tabs.map((t) => (
                <button key={t.path} type="button" className="gl-tab" onClick={() => navigate(t.path)}>
                    <Icon name={t.icon} />
                    <span>{t.label}</span>
                </button>
            ))}
            <button type="button" className="gl-tab" onClick={onOpenCart}>
                <Icon name="cart" />
                <span>Troli</span>
                {cartCount > 0 && <b className="gl-tab__count">{cartCount}</b>}
            </button>
        </nav>
    );
}

function Icon({ name }) {
    const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
    switch (name) {
        case 'home': return <svg {...common}><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>;
        case 'shop': return <svg {...common}><path d="M6 2h12l2 6H4z" /><path d="M4 8v12h16V8" /><path d="M9 21V11h6v10" /></svg>;
        case 'box': return <svg {...common}><path d="M21 8V7l-9-5-9 5v1l9 5 9-5z" /><path d="M3 7v10l9 5 9-5V7" /><path d="M12 12v10" /></svg>;
        case 'track': return <svg {...common}><path d="M4 4h16v16H4z" /><path d="M8 8h8v8H8z" /></svg>;
        case 'cart': return <svg {...common}><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="17" cy="20" r="1.2" /></svg>;
        default: return null;
    }
}
