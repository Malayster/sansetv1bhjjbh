import { ShoppingBag } from 'lucide-react';

export function KkNavbar({ cartCount = 0, onCartClick }) {
    const links = [
        { label: 'Produk', href: '#produk' },
        { label: 'Kepercayaan', href: '#kepercayaan' },
        { label: 'Persijilan', href: '#sijil' },
        { label: 'Perjalanan', href: '#perjalanan' },
        { label: 'FAQ', href: '#faq' }
    ];
    return (
        <header className="kc-nav">
            <div className="kc-nav__in kc-in">
                <a href="/" className="kc-nav__brand">
                    <span className="kc-nav__logo">🦖</span> DIN'O EMPIRE
                </a>
                <nav className="kc-nav__links">
                    {links.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
                </nav>
                <button className="kc-nav__cart" onClick={onCartClick} aria-label="Buka troli">
                    <ShoppingBag size={16} /> Beg <span>{cartCount}</span>
                </button>
            </div>
        </header>
    );
}
