import { ShoppingBag } from 'lucide-react';

/**
 * Navbar pill — sticky, logo + 5 pautan + ikon troli dengan badge.
 */
export function GlassNavbar({ cartCount = 0, onCartClick }) {
    const links = [
        { label: 'Produk', href: '#produk' },
        { label: 'Kepercayaan', href: '#kepercayaan' },
        { label: 'Persijilan', href: '#sijil' },
        { label: 'Perjalanan', href: '#perjalanan' },
        { label: 'FAQ', href: '#faq' }
    ];
    return (
        <header className="gl-nav">
            <div className="gl-nav__brand">
                <span className="gl-nav__logo">🦖</span> DIN'O EMPIRE
            </div>
            <nav className="gl-nav__links">
                {links.map(l => (
                    <a key={l.href} href={l.href}>{l.label}</a>
                ))}
            </nav>
            <button className="gl-nav__cart" onClick={onCartClick}>
                🛒 Beg <span>{cartCount}</span>
            </button>
        </header>
    );
}
