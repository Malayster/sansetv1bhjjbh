import { ShoppingBag } from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { useSettings } from '../../../context/SettingsContext';

/**
 * Navbar pill glass — sticky terapung. Logo sebenar (settings) + pautan
 * seksyen + troli berfungsi (buka CartSidebar melalui CartContext).
 */
export function GlassNavbar({ cartCount = 0, onCartClick }) {
    const { setIsSidebarOpen, toggleSidebar } = useCart();
    const { settings } = useSettings();

    const links = [
        { label: 'Produk', href: '#produk' },
        { label: 'Kepercayaan', href: '#kepercayaan' },
        { label: 'Persijilan', href: '#sijil' },
        { label: 'Perjalanan', href: '#perjalanan' },
        { label: 'FAQ', href: '#faq' }
    ];
    const openCart = () => {
        if (typeof onCartClick === 'function') return onCartClick();
        if (typeof setIsSidebarOpen === 'function') return setIsSidebarOpen(true);
        if (typeof toggleSidebar === 'function') toggleSidebar();
    };
    return (
        <header className="gl-nav">
            <div className="gl-nav__brand">
                {settings?.logoUrl && settings?.logoMode !== 'text'
                    ? <img src={settings.logoUrl} alt={settings?.siteAdi || "DIN'O EMPIRE"} style={{ width: 34, height: 34, borderRadius: 10, objectFit: 'contain', background: 'rgba(255,255,255,.9)', padding: 3 }} />
                    : <span className="gl-nav__logo">🦖</span>}
                {settings?.siteAdi || "DIN'O EMPIRE"}
            </div>
            <nav className="gl-nav__links">
                {links.map(l => (
                    <a key={l.href} href={l.href}>{l.label}</a>
                ))}
            </nav>
            <button className="gl-nav__cart" onClick={openCart} aria-label="Buka troli">
                <ShoppingBag size={16} /> Beg <span>{cartCount}</span>
            </button>
        </header>
    );
}
