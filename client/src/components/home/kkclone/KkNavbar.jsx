import { ShoppingBag } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';

export function KkNavbar({ cartCount = 0, onCartClick }) {
    const { settings } = useSettings();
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
                    {settings?.logoUrl && settings?.logoMode !== 'text'
                        ? <img src={settings.logoUrl} alt={settings?.siteAdi || "DIN'O EMPIRE"} style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'contain', background: '#fff', padding: 2 }} />
                        : <span className="kc-nav__logo">D•E</span>}
                    {settings?.siteAdi || "DIN'O EMPIRE"}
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
