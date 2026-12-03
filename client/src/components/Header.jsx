import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Lock, Truck, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { NavigationSidebar } from './NavigationSidebar';
import { authClient } from '../lib/authClient';

/**
 * Navbar gaya Tema (klon kk-header) — putih, tiga breakpoint:
 *   Telefon  (<768)  : [☰] [logo] ....... [🔍] [troli n]
 *   Tablet   (768-1023): [logo] [search] .... [🔍] [troli n]
 *   PC       (1024+) : [logo] [search] [nav links] [👤] [troli n]
 */
export function Header() {
    const { toggleSidebar, setIsSidebarOpen, cartCount } = useCart();
    const { settings, cms } = useSettings();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [isNavSidebarOpen, setIsNavSidebarOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const { data: session } = authClient.useSession();

    // Bayang halus bila halaman discroll
    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/kedai?search=${encodeURIComponent(searchQuery.trim())}`);
            setShowSearch(false);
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

    return (
        <header className={`kk2-header ${isScrolled ? 'is-scrolled' : ''}`}>
            {/* ── BANNER MOD CUTI (prioriti tertinggi bila aktif) ── */}
            {settings?.holidayMode?.active && (
                <div className="bg-rose-700 text-white text-[11px] sm:text-xs font-bold py-2 px-4 text-center truncate">
                    🌴 {settings.holidayMode.notice || "Kilang sedang bercuti. Pesanan masih diterima & akan diproses sejurus operasi bersambung."}
                </div>
            )}

            {/* ── ANNOUNCEMENT BAR — gaya Tema, strip ink ── */}
            <div className="bg-emerald-700 text-white text-[10px] sm:text-[11px] font-bold py-1.5 sm:py-2 px-3 sm:px-4 text-center tracking-wide flex items-center justify-center gap-2" style={{ color: '#ffffff' }}>
                <Truck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                    {cms?.announcement_bar?.text || "PENGHANTARAN PERCUMA untuk pesanan atas RM100 • 100% Halal Kilang Kuala Ketil"}
                </span>
            </div>

            {/* ── NAVBAR UTAMA — putih gaya Tema ── */}
            <nav>
                <div className="kk2-header__in">
                    {/* KIRI: Hamburger telefon + Logo */}
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            onClick={() => setIsNavSidebarOpen(true)}
                            className="kk2-iconbtn md:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu size={22} />
                        </button>

                        <Link to="/" className="kk2-header__logo" aria-label="DIN'O EMPIRE laman utama">
                            {settings?.logoUrl && settings?.logoMode !== 'text' ? (
                                <img
                                    src={settings.logoUrl}
                                    alt={settings?.siteAdi || "DIN'O EMPIRE"}
                                    className="h-9 sm:h-10 w-auto max-w-[120px] sm:max-w-[160px] object-contain"
                                />
                            ) : (
                                <>
                                    <span className="kk2-header__logo-badge">D•E</span>
                                    <span className="kk2-header__brand">
                                        <b>{settings?.siteAdi || "DIN'O EMPIRE"}</b>
                                        <span>Kilang Kuala Ketil</span>
                                    </span>
                                </>
                            )}
                        </Link>
                    </div>

                    {/* TENGAH: Search bar (klon kk-search, ≥768px) */}
                    <form onSubmit={handleSearch} className="kk-search" role="search">
                        <Search size={16} className="text-slate-400 shrink-0" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari produk, cth. pek kilang"
                            aria-label="Cari produk"
                        />
                        <button type="submit">Cari</button>
                    </form>

                    {/* NAV LINKS desktop (≥1024px) */}
                    <nav className="kk2-nav" aria-label="Navigasi utama">
                        <Link to="/kedai">Kedai</Link>
                        <Link to="/bina-box">Bina Box</Link>
                        <Link to="/langganan">Pelan Jimat</Link>
                        <Link to="/tentang">Tentang Kami</Link>
                        <Link to="/hubungi">Hubungi</Link>
                    </nav>

                    {/* KANAN: Ikon ikut gaya Tema (akaun + troli) */}
                    <div className="kk2-header__icons">
                        {/* Carian telefon — overlay penuh */}
                        {showSearch ? (
                            <form onSubmit={handleSearch} className="fixed md:hidden inset-x-0 top-0 z-[60] flex items-center bg-white px-3 py-3 shadow-lg">
                                <Search size={16} className="text-slate-400 shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari produk kilang..."
                                    className="flex-1 bg-transparent border-0 text-slate-900 text-sm px-3 py-2 focus:outline-none"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    className="ml-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black cursor-pointer"
                                >
                                    Cari
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowSearch(false)}
                                    className="ml-2 text-slate-500 hover:text-slate-900 p-2"
                                >
                                    <X size={18} />
                                </button>
                            </form>
                        ) : (
                            <button
                                onClick={() => setShowSearch(true)}
                                className="kk2-iconbtn md:hidden"
                                title="Cari Barangan"
                            >
                                <Search size={20} />
                            </button>
                        )}

                        {/* Akaun pelanggan — log masuk / menu akaun */}
                        {session ? (
                            <div className="relative hidden md:block">
                                <button
                                    onClick={() => setAccountOpen(o => !o)}
                                    className="kk2-iconbtn"
                                    title={session.user.email}
                                    aria-label="Menu akaun"
                                >
                                    {session.user.image
                                        ? <img src={session.user.image} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                                        : <User size={20} />}
                                </button>
                                {accountOpen && (
                                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 text-sm">
                                        <div className="px-4 py-2 border-b border-slate-100">
                                            <div className="font-bold text-slate-900 truncate">{session.user.name}</div>
                                            <div className="text-xs text-slate-500 truncate">{session.user.email}</div>
                                        </div>
                                        <Link
                                            to="/langganan"
                                            onClick={() => setAccountOpen(false)}
                                            className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                                        >
                                            Akaun Saya
                                        </Link>
                                        <button
                                            onClick={async () => { setAccountOpen(false); await authClient.signOut(); }}
                                            className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                        >
                                            Log keluar
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to="/?login=1&redirect=/langganan" className="kk2-iconbtn hidden md:flex" title="Log Masuk">
                                <User size={20} />
                            </Link>
                        )}

                        {/* Troli — ikon gaya Tema dgn badge */}
                        <button
                            onClick={openCart}
                            className="kk2-iconbtn"
                            title="Troli Belian"
                            aria-label={`Troli, ${cartCount} item`}
                        >
                            <ShoppingBag size={20} />
                            {cartCount > 0 && <b className="kk2-tab__count">{cartCount}</b>}
                        </button>

                        {/* Pentadbir — teks kecil di PC sahaja (kelihatan Tema takde, tapi perlu akses) */}
                        <a
                            href={adminHref}
                            target={adminHref.startsWith('http') ? '_blank' : undefined}
                            rel="noreferrer"
                            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-[#e2e8f0] transition"
                            title="Papan Pemuka Pentadbir"
                        >
                            <Lock className="w-3 h-3 text-amber-500" />
                            <span>Pentadbir</span>
                        </a>
                    </div>
                </div>
            </nav>

            {/* Drawer navigasi */}
            <NavigationSidebar
                isOpen={isNavSidebarOpen}
                onClose={() => setIsNavSidebarOpen(false)}
            />
        </header>
    );
}
