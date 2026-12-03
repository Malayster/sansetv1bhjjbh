import { HomePage } from './pages/HomePage';
import { RetailHomePage } from './pages/RetailHomePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PaymentFailurePage } from './pages/PaymentFailurePage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { AboutPage } from './pages/AboutPage';
import { LegalPage } from './pages/LegalPage';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { CartSidebar } from './components/CartSidebar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import { BrowserRouter, Routes, Route, useLocation, useSearchParams, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { SettingsProvider, useSettings } from './context/SettingsContext';

import { Shop } from './pages/Shop';
import { BoxBuilderPage } from './pages/BoxBuilderPage';
import { AccountDashboardPage } from './pages/AccountDashboardPage';
import { ReceiptPage } from './pages/ReceiptPage';
import { WhatsAppButton } from './components/WhatsAppButton';
import { LoginModal } from './components/LoginModal';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { TikTokBioPage } from './pages/TikTokBioPage';

const isAdminDomain = typeof window !== 'undefined' && window.location.hostname === 'admin.dinoempire.my';
const isLocalhost = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

function AdminExternalRedirect() {
    useEffect(() => {
        window.location.replace('https://admin.dinoempire.my');
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center p-6 text-center font-sans">
            <div className="space-y-3">
                <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm font-bold text-white">Mengarahkan ke Portal Pentadbir...</p>
                <p className="text-xs text-slate-400">https://admin.dinoempire.my</p>
            </div>
        </div>
    );
}

/** Semua login melalui modal di frontend utama — laluan lama dipetakan semula. */
function LoginRedirect() {
    const [params] = useSearchParams();
    const q = new URLSearchParams(params);
    q.set('login', '1');
    if (!q.get('redirect')) q.set('redirect', isLocalhost ? '/admin' : '/langganan');
    return <Navigate to={`/?${q.toString()}`} replace />;
}

function AdminToMainLogin() {
    useEffect(() => {
        const [params] = [new URLSearchParams(window.location.search)];
        const err = params.get('error') ? `&error=${encodeURIComponent(params.get('error'))}` : '';
        window.location.replace(
            `https://dinoempire.my/?login=1&redirect=${encodeURIComponent('https://admin.dinoempire.my/')}${err}`
        );
    }, []);
    return null;
}

function AppLayout() {
    const location = useLocation();
    const { settings } = useSettings();
    const isAdminRoute = isAdminDomain || location.pathname.startsWith('/admin') || location.pathname === '/login';
    const isBioRoute = location.pathname === '/tt' || location.pathname === '/bio';
    const isHomeRoute = location.pathname === '/' || location.pathname === '/enterprise';
    const isCustomLayout = isAdminRoute || isBioRoute;  // home kini dapat Header/Footer global (tema bersatu)

    const activeTheme = settings?.parsedTheme || {};
    const themeScope = activeTheme.scope || 'both';
    const isAdminThemed = themeScope === 'both' || themeScope === 'admin';
    const isWebThemed = themeScope === 'both' || themeScope === 'website';

    if (isAdminDomain) {
        return (
            <div
                className={`min-h-screen flex flex-col transition-colors duration-300 dino-admin-root ${isAdminThemed ? 'dino-themed' : 'bg-slate-950 text-slate-100'}`}
                style={isAdminThemed ? {
                    backgroundColor: 'var(--dino-bg, #090f1a)',
                    color: 'var(--dino-text, #f8fafc)',
                    fontFamily: 'var(--dino-font, Outfit, Inter, system-ui, sans-serif)',
                    backgroundImage: 'var(--dino-pattern-image, none)',
                    backgroundSize: 'var(--dino-pattern-size, auto)'
                } : undefined}
            >
                <main className="flex-1 min-h-0">
                    <Routes>
                        <Route path="/login" element={<AdminToMainLogin />} />
                        <Route path="/admin/login" element={<AdminToMainLogin />} />
                        <Route path="/" element={<AdminDashboardPage />} />
                        <Route path="/admin" element={<AdminDashboardPage />} />
                        <Route path="/admin/*" element={<AdminDashboardPage />} />
                        <Route path="*" element={<AdminDashboardPage />} />
                    </Routes>
                </main>
            </div>
        );
    }

    const themeBg = activeTheme.bg || '#090f1a';
    const themeText = activeTheme.text || '#f8fafc';
    // Halaman website root guna tema klon Tema: putih + DM Sans (font asal)
    const isCloneTheme = !isAdminRoute && !isHomeRoute;  // homepage guna tema glass gelap

    return (
        <div
            className={`min-h-screen flex flex-col transition-colors duration-300 ${isAdminRoute ? `dino-admin-root ${isAdminThemed ? 'dino-themed' : ''}` : `dino-website-root`}`}
            style={isHomeRoute ? {
                backgroundColor: '#ffffff',
                fontFamily: "'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"
            } : isCloneTheme ? {
                backgroundColor: '#FFFFFF',
                fontFamily: "'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"
            } : {
                backgroundColor: themeBg,
                color: themeText,
                fontFamily: 'var(--dino-font, Outfit, Inter, system-ui, sans-serif)',
                backgroundImage: 'var(--dino-pattern-image, none)',
                backgroundSize: 'var(--dino-pattern-size, auto)'
            }}
        >
            {!isCustomLayout && <Header />}
            <main className="flex-1 min-h-0">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/enterprise" element={<HomePage />} />
                    <Route path="/runcit" element={<RetailHomePage />} />
                    <Route path="/tt" element={<TikTokBioPage />} />
                    <Route path="/bio" element={<TikTokBioPage />} />

                    {/* Routes Melayu */}
                    <Route path="/kedai" element={<Shop />} />
                    <Route path="/bina-box" element={<BoxBuilderPage />} />
                    <Route path="/langganan" element={<AccountDashboardPage />} />
                    <Route path="/akaun" element={<AccountDashboardPage />} />
                    <Route path="/resit/:token" element={<ReceiptPage />} />
                    <Route path="/log-masuk" element={<LoginRedirect />} />
                    <Route path="/produk/:slug" element={<ProductDetailPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/bayaran" element={<CheckoutPage />} />
                    <Route path="/jejak-pesanan" element={<OrderTrackingPage />} />
                    <Route path="/payment/success" element={<PaymentSuccessPage />} />
                    <Route path="/payment/failure" element={<PaymentFailurePage />} />
                    <Route path="/hubungi" element={<ContactPage />} />
                    <Route path="/soalan-lazim" element={<FAQPage />} />
                    <Route path="/tentang" element={<AboutPage />} />

                    <Route path="/login" element={<LoginRedirect />} />
                    <Route path="/admin/login" element={isLocalhost ? <LoginRedirect /> : <AdminExternalRedirect />} />
                    <Route path="/admin" element={isLocalhost ? <AdminDashboardPage /> : <AdminExternalRedirect />} />
                    <Route path="/admin/*" element={isLocalhost ? <AdminDashboardPage /> : <AdminExternalRedirect />} />

                    <Route path="/pulangan" element={<LegalPage title="Syarat Pemulangan" contentKey="pulangan" />} />
                    <Route path="/penghantaran" element={<LegalPage title="Kadar & Maklumat Penghantaran" contentKey="penghantaran" />} />
                    <Route path="/terma-syarat" element={<LegalPage title="Terma & Syarat Jualan" contentKey="terma-syarat" />} />
                    <Route path="/maklumat-awal" element={<LegalPage title="Maklumat Awal Pembelian" contentKey="maklumat-awal" />} />
                    <Route path="/privasi" element={<LegalPage title="Dasar Privasi & Perlindungan Data (PDPA)" contentKey="privasi-pdpa" />} />

                    {/* Redirect dari routes Turki lama */}
                    <Route path="/magaza" element={<Navigate to="/kedai" replace />} />
                    <Route path="/urun/:slug" element={<Navigate to="/produk/:slug" replace />} />
                    <Route path="/siparis-takip" element={<Navigate to="/jejak-pesanan" replace />} />
                    <Route path="/odeme" element={<Navigate to="/bayaran" replace />} />
                    <Route path="/iletisim" element={<Navigate to="/hubungi" replace />} />
                    <Route path="/sss" element={<Navigate to="/soalan-lazim" replace />} />
                    <Route path="/hakkimizda" element={<Navigate to="/tentang" replace />} />
                    <Route path="/iade-degisim" element={<Navigate to="/pulangan" replace />} />
                    <Route path="/kargo-bilgileri" element={<Navigate to="/penghantaran" replace />} />
                    <Route path="/mesafeli-satis-sozlesmesi" element={<Navigate to="/terma-syarat" replace />} />
                    <Route path="/on-bilgilendirme" element={<Navigate to="/maklumat-awal" replace />} />
                    <Route path="/gizlilik-ve-kvkk" element={<Navigate to="/privasi" replace />} />
                </Routes>
            </main>
            {!isCustomLayout && <Footer />}
            <CartSidebar />
            <LoginModal />
            {!isCustomLayout && <WhatsAppButton />}
        </div>
    );
}

function App() {
    // Tangkap kod rujukan (?ref=KOD) sebelum routing bersih
    useEffect(() => {
        try {
            const p = new URLSearchParams(window.location.search);
            const ref = (p.get('ref') || '').trim();
            if (ref && /^[A-Za-z0-9_-]{4,16}$/.test(ref)) {
                localStorage.setItem('dino_ref', ref.toUpperCase());
                p.delete('ref');
                const q = p.toString();
                window.history.replaceState({}, '', window.location.pathname + (q ? `?${q}` : ''));
            }
        } catch { /* pelayar lama */ }
    }, []);

    return (
        <ErrorBoundary>
            <HelmetProvider>
                <BrowserRouter>
                    <ScrollToTop />
                    <SettingsProvider>
                        <ToastProvider>
                            <CartProvider>
                                <AppLayout />
                            </CartProvider>
                        </ToastProvider>
                    </SettingsProvider>
                </BrowserRouter>
            </HelmetProvider>
        </ErrorBoundary>
    );
}

export default App;
