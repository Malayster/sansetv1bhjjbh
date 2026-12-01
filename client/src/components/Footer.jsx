import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

const InstagramIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.919 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073-1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162-2.209 0-4-1.79-4-4s1.791-4 4-4 4 1.791 4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.439 1.441 1.439c.795 0 1.439-.645 1.439-1.439s-.644-1.44-1.439-1.44z" />
    </svg>
);

const FacebookIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const TikTokIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.98v8.63c-.02 2.07-.72 4.1-2.11 5.64-1.61 1.79-3.98 2.76-6.39 2.67-2.34-.09-4.57-1.14-6.07-2.92-1.74-2.07-2.33-4.88-1.57-7.51.74-2.58 2.65-4.68 5.18-5.59 1.13-.41 2.33-.59 3.53-.55v4.12c-.79-.08-1.59.04-2.33.36-1.12.49-1.99 1.44-2.35 2.61-.39 1.28-.15 2.7.63 3.76.78 1.05 2.04 1.65 3.34 1.57 1.35-.08 2.58-.8 3.25-1.96.42-.73.61-1.57.6-2.42V.02z" />
    </svg>
);

const YouTubeIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" />
    </svg>
);

/**
 * Footer gaya Tema (klon kk-footer) — putih, CTA + 3 lajur pautan +
 * kontak + sosial + bar base. Kandungan kekal DIN'O EMPIRE.
 */
export function Footer() {
    const { settings } = useSettings();
    const siteTitle = settings.siteAdi || "DIN'O EMPIRE";
    const email = settings.iletisimEmail || 'dinoempire@gmail.com';
    const rawNum = settings.whatsappNumarasi || settings.telefon || '016-6911020';
    const digits = rawNum.replace(/[^0-9]/g, '');
    const cleanNum = digits && /^60/.test(digits) ? digits
        : digits && /^0/.test(digits) ? '60' + digits.slice(1)
        : '60' + digits;
    const displayNum = cleanNum.replace(/^60/, '+60 ');
    const waText = encodeURIComponent(`Salam, saya dari laman web ${siteTitle}.`);

    return (
        <footer className="kk2-footer">
            {/* ── TOP: CTA + pautan ── */}
            <div className="kk2-footer__top">
                <div className="kk2-in">
                    <div>
                        <p className="kk2-lbl">{siteTitle}</p>
                        <p className="kk2-footer__cta-title">Belanja jadi mudah <span>Sentiasa Jadi.</span></p>
                        <div className="kk2-footer__cta-btns">
                            <Link to="/kedai" className="kk2-footer__btn kk2-footer__btn--gold">Kedai Sekarang</Link>
                            <Link to="/bina-box" className="kk2-footer__btn">Bina Box</Link>
                        </div>
                    </div>
                    <nav aria-label="Footer" className="kk2-footer__links">
                        <div>
                            <h2>Kedai</h2>
                            <ul>
                                <li><Link to="/kedai">Semua Produk</Link></li>
                                <li><Link to="/kedai?filter=featured">Pilihan Ramai</Link></li>
                                <li><Link to="/bina-box">Bina Box Sendiri</Link></li>
                                <li><Link to="/langganan">Pelan Jimat</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h2>Syarikat</h2>
                            <ul>
                                <li><Link to="/tentang">Tentang Kami</Link></li>
                                <li><Link to="/hubungi">Hubungi</Link></li>
                                <li><Link to="/soalan-lazim">Soalan Lazim</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h2>Bantuan</h2>
                            <ul>
                                <li><Link to="/penghantaran">Penghantaran</Link></li>
                                <li><Link to="/pulangan">Pulangan &amp; Bayaran Balik</Link></li>
                                <li><Link to="/terma-syarat">Terma &amp; Syarat</Link></li>
                                <li><Link to="/privasi">Dasar Privasi (PDPA)</Link></li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </div>

            {/* ── BOTTOM: brand + kontak + sosial ── */}
            <div className="kk2-footer__bottom">
                <div className="kk2-in">
                    <div className="kk2-footer__brand">
                        <span className="kk2-header__logo-badge" aria-hidden="true">D•E</span>
                        <div>
                            <p className="kk2-footer__tag">Kualiti Kilang Tanpa Kompromi</p>
                            <p className="kk2-footer__line">Sentiasa Bersamamu | Terus Dari Kilang | Kuala Ketil, Kedah</p>
                        </div>
                    </div>
                    <div className="kk2-footer__contact">
                        <h2>Hubungi Kami</h2>
                        <address style={{ fontStyle: 'normal' }}>
                            <strong>{siteTitle}</strong><br />
                            Kawasan Perusahaan Kuala Ketil,<br />
                            09300 Kuala Ketil, Kedah, Malaysia
                        </address>
                        <div className="kk2-footer__mails" style={{ marginTop: 8 }}>
                            <p>Emel: <a href={`mailto:${email}`}>{email}</a></p>
                            <p>WhatsApp: <a href={`https://wa.me/${cleanNum}?text=${waText}`} target="_blank" rel="noopener noreferrer">{displayNum}</a></p>
                        </div>
                    </div>
                    <div style={{ marginTop: 18 }}>
                        <span className="text-xs font-bold tracking-widest uppercase text-slate-400 block mb-3">Ikut Kami</span>
                        <div className="flex items-center gap-3 text-slate-600">
                            <a href="https://www.tiktok.com/@lemunikualaketil" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:text-slate-900 transition"><TikTokIcon /></a>
                            <a href={settings.instagramUrl || 'https://www.instagram.com/lemunilaziz/'} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-slate-900 transition"><InstagramIcon /></a>
                            <a href={settings.facebookUrl || 'https://www.facebook.com/'} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-slate-900 transition"><FacebookIcon /></a>
                            <a href={`https://wa.me/${cleanNum}?text=${waText}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:text-slate-900 transition"><WhatsAppIcon /></a>
                            <a href="https://www.youtube.com/@dinoempire" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-slate-900 transition"><YouTubeIcon /></a>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── BASE ── */}
            <div className="kk2-footer__base">
                <div className="kk2-in">
                    <span>&copy; {new Date().getFullYear()} {siteTitle}. Hak Cipta Terpelihara.</span>
                </div>
            </div>
        </footer>
    );
}
