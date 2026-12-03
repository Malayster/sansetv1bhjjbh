import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShoppingBag, Search, Menu, Lock, Truck, User, ChevronDown, LogIn, LayoutDashboard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { NavigationSidebar } from './NavigationSidebar';
import { authClient } from '../lib/authClient';
import api from '../lib/axios';

const CATS_CACHE_KEY = 'dino_categories_v1';

/** Satu navbar untuk SEMUA halaman — menu penuh, dropdown kategori DB, SPA Link. */
export function Header() {
    const { setIsSidebarOpen, toggleSidebar, cartCount } = useCart();
    const { settings, cms } = useSettings();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');
    const [isNavSidebarOpen, setIsNavSidebarOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [categories, setCategories] = useState([]);
    const { data: session } = authClient.useSession();

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 6);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        let alive = true;
        try {
            const cached = JSON.parse(sessionStorage.getItem(CATS_CACHE_KEY) || 'null');
            if (cached?.length) setCategories(cached);
        } catch { /* cache rosak → fetch semula */ }
        api.get('/api/v1/categories')
            .then(res => {
                const list = (res.data?.data || []).filter(c => c.aktif !== false);
                if (!alive) return;
                setCategories(list);
                try { sessionStorage.setItem(CATS_CACHE_KEY, JSON.stringify(list)); } catch { /* penuh */ }
            })
            .catch(() => {});
        return () => { alive = false; };
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/kedai?search=${encodeURIComponent(searchQuery.trim())}`);
            setIsNavSidebarOpen(false);
        }
    };

    const openCart = () => {
        if (typeof setIsSidebarOpen === 'function') setIsSidebarOpen(true);
        else if (typeof toggleSidebar === 'function') toggleSidebar();
    };

    const adminHref = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
        ? '/admin'
        : 'https://admin.dinoempire.my';

    const links = [
        { label: 'Kedai', to: '/kedai', dd: true },
        { label: 'Bina Box', to: '/bina-box' },
        { label: 'Pelan Jimat', to: '/langganan' },
        { label: 'Jejak Pesanan', to: '/jejak-pesanan' },
        { label: 'FAQ', to: '/soalan-lazim' },
        { label: 'Tentang', to: '/tentang' },
        { label: 'Hubungi', to: '/hubungi' },
    ];

    const isActive = (to) => location.pathname === to || (to !== '/' && location.pathname.startsWith(to + '/'));

    return (
        <>
            {/* BANNER MOD CUTI */}
            {settings?.holidayMode?.active && (
                <div style={{ background: 'var(--d-danger)', color: '#fff' }} className="text-[11px] sm:text-xs font-bold py-2 px-4 text-center truncate">
                    🌴 {settings.holidayMode.notice || "Kilang sedang bercuti. Pesanan masih diterima & akan diproses sejurus operasi bersambung."}
                </div>
            )}

            {/* STRIP PENGUMUMAN */}
            <div className="topbar">
                <span className="inline-flex items-center gap-2 justify-center">
                    <Truck size={13} style={{ color: 'var(--gold-line)' }} />
                    <span className="truncate">
                        {cms?.announcement_bar?.text || (<>PENGHANTARAN PERCUMA untuk pesanan atas <b>RM100</b> • 100% Halal Kilang Kuala Ketil</>)}
                    </span>
                </span>
            </div>

            {/* BAR UTAMA — elemen sticky sebenar (range penuh, bukan clamp dalam <header>) */}
            <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
                <div className="container-x">
                    <div className="site-header__bar">
                        <button
                            onClick={() => setIsNavSidebarOpen(true)}
                            className="icon-btn lg:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu size={22} />
                        </button>

                        <Link to="/" className="site-header__brand">
                            {settings?.logoUrl && settings?.logoMode !== 'text' ? (
                                <img src={settings.logoUrl} alt={settings?.siteAdi || "DIN'O EMPIRE"} />
                            ) : (
                                <span className="site-header__logo">D•E</span>
                            )}
                            <span>
                                {settings?.siteAdi || "DIN'O EMPIRE"}
                                <small>Kilang Kuala Ketil</small>
                            </span>
                        </Link>

                        <nav className="site-header__links" aria-label="Navigasi utama">
                            {links.map(l => l.dd && categories.length > 0 ? (
                                <div key={l.to} className={`nav-dd ${isActive(l.to) ? 'is-active' : ''}`}>
                                    <Link
                                        to={l.to}
                                        className={`nav-link ${isActive(l.to) ? 'is-active' : ''}`}
                                    >
                                        {l.label} <ChevronDown size={14} />
                                    </Link>
                                    <div className="nav-dd__menu">
                                        {categories.map(c => (
                                            <Link key={c.id} to={`/kedai?kategori=${encodeURIComponent(c.slug)}`} className="nav-dd__item">
                                                <span>{c.ad}</span>
                                                <span className="go">Lihat →</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <Link key={l.to} to={l.to} className={`nav-link ${isActive(l.to) ? 'is-active' : ''}`}>
                                    {l.label}
                                </Link>
                            ))}
                        </nav>

                        <form onSubmit={handleSearch} className="site-header__search" role="search">
                            <Search size={16} />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari produk kilang..."
                                aria-label="Cari produk"
                            />
                        </form>

                        <div className="site-header__actions">
                            {/* Akaun */}
                            {session ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setAccountOpen(o => !o)}
                                        className="icon-btn"
                                        aria-label="Menu akaun"
                                        title={session.user.email}
                                    >
                                        {session.user.image
                                            ? <img src={session.user.image} alt="" className="w-7 h-7 rounded-full" referrerPolicy="no-referrer" />
                                            : <User size={20} />}
                                    </button>
                                    {accountOpen && (
                                        <div className="absolute right-0 top-full mt-2 w-60 card p-2 z-[70]">
                                            <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--d-line)' }}>
                                                <div className="font-bold truncate" style={{ color: 'var(--d-ink)' }}>{session.user.name}</div>
                                                <div className="text-xs truncate" style={{ color: 'var(--d-muted)' }}>{session.user.email}</div>
                                            </div>
                                            <Link to="/langganan" onClick={() => setAccountOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[var(--d-50)]" style={{ color: 'var(--d-text)' }}>
                                                Akaun Saya
                                            </Link>
                                            <a href={adminHref} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[var(--d-50)]" style={{ color: 'var(--d-text)' }}>
                                                <LayoutDashboard size={15} /> Papan Pemuka
                                            </a>
                                            <button
                                                onClick={async () => { setAccountOpen(false); await authClient.signOut(); navigate('/'); }}
                                                className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold hover:bg-[var(--d-danger-bg)]"
                                                style={{ color: 'var(--d-danger)' }}
                                            >
                                                Log keluar
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <a href="/?login=1&redirect=%2Flangganan" className="icon-btn" title="Log Masuk">
                                    <LogIn size={20} />
                                </a>
                            )}

                            {/* Pentadbir (PC) */}
                            <a
                                href={adminHref}
                                className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition"
                                style={{ borderColor: 'var(--d-line)', color: 'var(--d-text)', background: 'var(--d-surface)' }}
                                title="Papan Pemuka Pentadbir"
                            >
                                <Lock size={13} style={{ color: 'var(--gold-deep)' }} />
                                Pentadbir
                            </a>

                            <button onClick={openCart} className="icon-btn" aria-label={`Troli, ${cartCount} item`} title="Troli Belian">
                                <ShoppingBag size={21} />
                                {cartCount > 0 && <span className="icon-btn__count">{cartCount}</span>}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <NavigationSidebar
                isOpen={isNavSidebarOpen}
                onClose={() => setIsNavSidebarOpen(false)}
                categories={categories}
            />
        </>
    );
}