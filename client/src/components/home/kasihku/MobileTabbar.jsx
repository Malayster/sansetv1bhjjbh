/**
 * Tabbar mobile — 5 tab (Utama/Kedai/Bina Box/Troli/Hubungi), <768px sahaja.
 */
export function MobileTabbar({ cartCount, onOpenCart }) {
    const tabs = [
        { label: 'Utama', slug: '/', active: true },
        { label: 'Kedai', slug: '/kedai' },
        { label: 'Bina Box', slug: '/bina-box' }
    ];
    return (
        <nav className="kk2-tabbar" aria-label="Navigasi pantas">
            {tabs.map((t) => (
                <a key={t.slug} href={t.slug} className="kk2-tab is-active" onClick={(e) => { e.preventDefault(); window.location.hash = ''; window.dispatchEvent(new CustomEvent('kk2:navigate', { detail: t.slug })); }}>
                    <TabIcon slug={t.slug} />
                    <span>{t.label}</span>
                </a>
            ))}
            <button onClick={onOpenCart} className="kk2-tab" type="button">
                <TabIcon slug="troli" />
                <span>Troli</span>
                {cartCount > 0 && <b className="kk2-tab__count">{cartCount}</b>}
            </button>
            <a href="#hubungi" className="kk2-tab" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('kk2:navigate', { detail: '/hubungi' })); }}>
                <TabIcon slug="hubungi" />
                <span>Hubungi</span>
            </a>
        </nav>
    );
}

const TabIcon = ({ slug }) => {
    const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
    if (slug === '/') return <svg {...common}><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>;
    if (slug === 'troli') return <svg {...common}><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="17" cy="20" r="1.2" /></svg>;
    if (slug === 'hubungi') return <svg {...common}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" /></svg>;
    if (slug === '/bina-box') return <svg {...common}><rect x="3" y="8" width="18" height="13" rx="2" /><path d="M12 8v13M3 12h18" /></svg>;
    return <svg {...common}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>;
};
