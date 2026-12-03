import { ShoppingBag } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';

/**
 * Navbar sticky — logo + pautan route sebenar + kategori dinamik dari DB.
 * Menu utama: Kedai, Bina Box, Tentang, Hubungi. Kategori ditarik dari prop.
 */
export function KkNavbar({ cartCount = 0, onCartClick, categories = [] }) {
    const { settings } = useSettings();
    // Pautan utama — route sebenar (bukan anchor rekaan)
    const links = [
        { label: 'Kedai', href: '/kedai' },
        { label: 'Bina Box', href: '/bina-box' },
        { label: 'Tentang', href: '/tentang' },
        { label: 'Hubungi', href: '/hubungi' }
    ];
    return (
        <header className="kc-nav">
            <div className="kc-nav__in">
                <a href="/" className="kc-nav__brand">
                    {settings?.logoUrl && settings?.logoMode !== 'text'
                        ? <img src={settings.logoUrl} alt={settings?.siteAdi || "DIN'O EMPIRE"} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'contain', background: '#fff', padding: 3 }} />
                        : <span className="kc-nav__logo">D•E</span>}
                    <span>{settings?.siteAdi || "DIN'O EMPIRE"}</span>
                </a>
                <nav className="kc-nav__links">
                    {links.map(l => (
                        <a key={l.href} href={l.href}>{l.label}</a>
                    ))}
                </nav>
                <button className="kc-nav__cart" onClick={onCartClick} aria-label="Buka troli">
                    <ShoppingBag size={18} /> Beg <span>{cartCount}</span>
                </button>
            </div>
        </header>
    );
}
