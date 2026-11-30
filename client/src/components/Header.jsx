import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Sparkles, Lock, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { NavigationSidebar } from './NavigationSidebar';

/**
 * Navbar DIN'O EMPIRE — mobile-first, tiga breakpoint:
 *   Telefon  (<640)  : [☰] [logo] ......... [🔍] [🛒 n]   (teks disembunyi)
 *   Tablet   (640-1023): [☰ Menu] [logo+nama] ... [🔍] [Beg Belian n] [Pentadbir]
 *   PC       (1024+) : [logo+badge] [nav links] ... [🔍] [Beg Belian] [Pentadbir]  (tiada hamburger)
 */
export function Header() {
    const { toggleSidebar, setIsSidebarOpen, cartCount } = useCart();
    const { settings, cms } = useSettings();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [isNavSidebarOpen, setIsNavSidebarOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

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
        <header className={`sticky top-0 left-0 right-0 z-50 font-sans transition-shadow duration-300 ${isScrolled ? 'shadow-[0_8px_30px_rgba(0,0,0,0.45)]' : ''}`}>
            {/* ── BANNER MOD CUTI (prioriti tertinggi bila aktif) ── */}
            {settings?.holidayMode?.active && (
                <div className="bg-rose-700 text-white text-[11px] sm:text-xs font-bold py-2 px-4 text-center border-b border-rose-500/30 truncate">
                    🌴 {settings.holidayMode.notice || "Kilang sedang bercuti. Pesanan masih diterima & akan diproses sejurus operasi bersambung."}
                </div>
            )}

            {/* ── ANNOUNCEMENT BAR — auto-truncate 1 baris di telefon ── */}
            <div className="bg-gradient-to-r from-emerald-950 via-emerald-800 to-emerald-950 text-white text-[10px] sm:text-[11px] font-bold py-1.5 sm:py-2 px-3 sm:px-4 text-center tracking-wide flex items-center justify-center gap-2 border-b border-emerald-500/20">
                <Truck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
                <span className="truncate">
                    {cms?.announcement_bar?.text || "PENGHANTARAN PERCUMA untuk pesanan atas RM100 • 100% Halal Kilang Kuala Ketil"}
                </span>
            </div>

            {/* ── NAVBAR UTAMA — kaca sticky ── */}
            <nav className="bg-slate-950/80/85 backdrop-blur-xl border-b border-white/[0.08] transition-all">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-2 sm:gap-4">

                    {/* KIRI: Hamburger (tablet sahaja — telefon guna hamburger kanan) + Logo */}
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                        {/* Hamburger tablet — berlabel */}
                        <button
                            onClick={() => setIsNavSidebarOpen(true)}
                            className="hidden sm:flex lg:hidden p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 items-center gap-2 text-xs font-semibold transition cursor-pointer"
                            title="Buka Menu"
                        >
                            <Menu size={17} className="text-emerald-400" />
                            <span className="font-mono">Menu</span>
                        </button>

                        <Link to="/" className="flex items-center gap-2.5 group min-w-0">
                            {settings?.logoUrl && settings?.logoMode !== 'text' ? (
                                <img
                                    src={settings.logoUrl}
                                    alt={settings?.siteAdi || "DIN'O EMPIRE"}
                                    className="h-9 sm:h-10 lg:h-12 w-auto max-w-[120px] sm:max-w-[160px] lg:max-w-[200px] object-contain group-hover:scale-105 transition rounded-lg"
                                />
                            ) : (
                                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] group-hover:scale-105 transition shrink-0">
                                    <span className="font-extrabold text-black font-mono text-base sm:text-lg tracking-tighter">D•E</span>
                                </div>
                            )}
                            <div className="hidden sm:flex flex-col min-w-0">
                                <span className="font-extrabold text-sm lg:text-base tracking-wider text-white font-mono truncate">
                                    {settings?.siteAdi || "DIN'O EMPIRE"}
                                    <span className="hidden lg:inline-flex ml-2 px-1.5 py-0.2 text-[9px] bg-emerald-500/20 text-emerald-400 rounded border border-emerald-500/30 uppercase font-mono align-middle">
                                        KILANG KUALA KETIL
                                    </span>
                                </span>
                                <span className="hidden lg:block text-[10px] text-white/50 tracking-wide">Kualiti Terjamin Terus Dari Kilang</span>
                            </div>
                        </Link>

                        {/* Nav links desktop (PC sahaja) */}
                        <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/80 ml-4">
                            <Link to="/kedai" className="hover:text-emerald-400 transition-colors">Koleksi Produk</Link>
                            <Link to="/bina-box" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-amber-300 font-semibold">
                                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                <span>Bina Box Sendiri</span>
                            </Link>
                            <Link to="/langganan" className="hover:text-emerald-400 transition-colors">Pelan Jimat</Link>
                            <Link to="/jejak-pesanan" className="hover:text-emerald-400 transition-colors">Jejak Pesanan</Link>
                            <Link to="/hubungi" className="hover:text-emerald-400 transition-colors">Hubungi</Link>
                        </div>
                    </div>

                    {/* KANAN: Carian, Troli, Pentadbir, Hamburger telefon */}
                    <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                        {/* Carian — kembang penuh-lebar overlay di telefon */}
                        {showSearch ? (
                            <form onSubmit={handleSearch} className="fixed sm:relative inset-x-0 top-0 sm:inset-auto z-[60] sm:z-auto flex items-center bg-slate-950/80 sm:bg-transparent px-3 sm:px-0 py-3 sm:py-0 animate-in fade-in duration-200">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari produk kilang..."
                                    className="flex-1 sm:w-52 lg:w-60 bg-black/80 border border-emerald-500/50 text-white text-sm px-4 py-2.5 sm:py-2 sm:pr-8 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-400 placeholder-white/40"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    className="sm:hidden ml-2 px-4 py-2.5 rounded-full bg-emerald-500 text-black text-xs font-black cursor-pointer"
                                >
                                    Cari
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowSearch(false)}
                                    className="ml-2 sm:absolute sm:right-2 sm:ml-0 text-white/60 hover:text-white p-2"
                                >
                                    <X size={18} />
                                </button>
                            </form>
                        ) : (
                            <button
                                onClick={() => setShowSearch(true)}
                                className="p-2 sm:p-2.5 text-white/70 hover:text-emerald-400 hover:bg-white/5 rounded-full transition cursor-pointer"
                                title="Cari Barangan"
                            >
                                <Search size={19} />
                            </button>
                        )}

                        {/* Troli — ikon+badge di telefon, ikon+teks di tablet+ */}
                        <button
                            onClick={openCart}
                            className="flex items-center gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-black text-xs font-black tracking-wide transition duration-200 shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer"
                            title="Troli Belian"
                        >
                            <ShoppingBag className="w-4 h-4 fill-black shrink-0" />
                            <span className="hidden sm:inline">Beg Belian</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-black text-emerald-300 text-[10px] font-mono font-bold">
                                {cartCount}
                            </span>
                        </button>

                        {/* Pentadbir — tablet & PC sahaja (telefon ada di sidebar) */}
                        <a
                            href={adminHref}
                            target={adminHref.startsWith('http') ? '_blank' : undefined}
                            rel="noreferrer"
                            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs border border-white/10 transition cursor-pointer"
                            title="Papan Pemuka Pentadbir"
                        >
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span className="font-semibold">Pentadbir</span>
                        </a>

                        {/* Hamburger telefon sahaja */}
                        <button
                            onClick={() => setIsNavSidebarOpen(true)}
                            className="sm:hidden p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
                            aria-label="Menu"
                        >
                            <Menu size={22} />
                        </button>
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

export default Header;
