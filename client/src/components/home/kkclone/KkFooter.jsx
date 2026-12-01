import { Link } from 'react-router-dom';
import { useSettings } from '../../../context/SettingsContext';

export function KkFooter() {
    const { settings } = useSettings();
    const site = settings?.siteAdi || "DIN'O EMPIRE";
    const phone = settings?.telefon || '016-6911020';
    const raw = settings?.whatsappNumarasi || settings?.telefon || '016-6911020';
    const wa = String(raw).replace(/[^0-9]/g, '');
    const waIntl = wa.startsWith('60') ? wa : wa.startsWith('0') ? '60' + wa.slice(1) : '60' + wa;

    return (
        <footer className="kc-footer">
            <div className="kc-in">
                <div className="kc-footer__grid">
                    <div className="kc-footer__brand">
                        <b>{site}</b>
                        <p>Barangan premium gred kilang, 100% halal, terus dari Kuala Ketil.</p>
                        <a href={`https://wa.me/${waIntl}`} target="_blank" rel="noreferrer" className="kc-btn kc-btn--primary">Hubungi WhatsApp</a>
                    </div>
                    <div className="kc-footer__col">
                        <b>Kedai</b>
                        <Link to="/kedai">Semua Produk</Link>
                        <Link to="/bina-box">Bina Box</Link>
                        <Link to="/jejak-pesanan">Jejak Pesanan</Link>
                    </div>
                    <div className="kc-footer__col">
                        <b>Info</b>
                        <Link to="/tentang">Tentang Kami</Link>
                        <Link to="/soalan-lazim">Soalan Lazim</Link>
                        <Link to="/hubungi">Hubungi</Link>
                    </div>
                    <div className="kc-footer__col">
                        <b>Kontak</b>
                        <a href={`tel:${phone}`}>{phone}</a>
                        <span>Kuala Ketil, Kedah</span>
                    </div>
                </div>
                <div className="kc-footer__base">
                    © {new Date().getFullYear()} {site}. Semua hak terpelihara.
                </div>
            </div>
        </footer>
    );
}
