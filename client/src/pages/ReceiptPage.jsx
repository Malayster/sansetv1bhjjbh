import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, Package } from 'lucide-react';
import { getApiUrl } from '../lib/axios';
import { useSettings } from '../context/SettingsContext';

const STATUS_LOKAL = {
    BEKLEMEDE: 'Menunggu Bayaran',
    HAZIRLANIYOR: 'Sedang Disediakan',
    KARGOLANDI: 'Dihantar',
    TAMAMLANDI: 'Selesai',
    IPTAL_EDILDI: 'Dibatalkan',
};
const rm = (n) => `RM ${Number(n || 0).toFixed(2)}`;

/** Resit boleh cetak — diakses via token milik pesanan (pola sama jejak pesanan). */
export function ReceiptPage() {
    const { token } = useParams();
    const { settings } = useSettings();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!token) return;
        fetch(`${getApiUrl()}/api/v1/orders/track?token=${encodeURIComponent(token)}`)
            .then(r => r.json())
            .then(d => {
                if (d.status === 'success' && d.data) setOrder(d.data);
                else setError(d.errorMessage || 'Pesanan tidak dijumpai.');
            })
            .catch(() => setError('Gagal memuatkan resit.'));
    }, [token]);

    if (error) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-4" style={{ background: 'var(--d-surface)', fontFamily: 'var(--d-font)' }}>
                <div className="card p-8 max-w-md w-full text-center">
                    <Package size={30} className="mx-auto mb-3" style={{ color: 'var(--d-300)' }} />
                    <div className="font-black text-lg" style={{ color: 'var(--d-ink)' }}>Resit Tidak Ditemui</div>
                    <p className="text-sm mt-1 mb-5" style={{ color: 'var(--d-muted)' }}>{error}</p>
                    <Link to="/langganan" className="btn btn-primary inline-flex">Ke Akaun Saya</Link>
                </div>
            </div>
        );
    }
    if (!order) {
        return <div className="min-h-[60vh] grid place-items-center" style={{ background: 'var(--d-surface)' }}><div className="animate-spin w-8 h-8 border-4 rounded-full" style={{ borderColor: 'var(--d-600)', borderTopColor: 'transparent' }} /></div>;
    }

    const pointsUsed = order.pointsGunakan ?? 0;
    const items = order.kalemler || [];

    return (
        <div className="min-h-screen py-8 px-4 print:py-0 print:px-0" style={{ background: 'var(--d-surface)', fontFamily: 'var(--d-font)' }}>
            <div className="container-x max-w-[820px]">
                <div className="flex items-center justify-between mb-4 print:hidden">
                    <Link to="/langganan" className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--d-muted)' }}>
                        <ArrowLeft size={16} /> Kembali
                    </Link>
                    <button onClick={() => window.print()} className="btn btn-primary inline-flex">
                        <Printer size={15} /> Cetak / Simpan PDF
                    </button>
                </div>

                <div className="receipt bg-white rounded-2xl border shadow-sm p-8 md:p-10">
                    <div className="flex items-start justify-between gap-4 pb-6 border-b">
                        <div>
                            <div className="text-xl font-black" style={{ color: 'var(--d-ink)' }}>{settings?.siteAdi || "DIN'O EMPIRE"}</div>
                            <div className="text-xs mt-1" style={{ color: 'var(--d-muted)' }}>Kawasan Perusahaan Kuala Ketil, 09300 Kuala Ketil, Kedah</div>
                            <div className="text-xs" style={{ color: 'var(--d-muted)' }}>100% Halal • Terus Dari Kilang</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--d-muted)' }}>Resit Pesanan</div>
                            <div className="font-black text-lg" style={{ color: 'var(--d-700)' }}>#{order.siparisNumarasi}</div>
                            <div className="text-xs mt-1" style={{ color: 'var(--d-muted)' }}>{order.olusturulmaTarihi ? new Date(order.olusturulmaTarihi).toLocaleString('ms-MY') : ''}</div>
                            <span className={`inline-block mt-2 text-[11px] font-black px-2.5 py-1 rounded-full ${order.durum === 'TAMAMLANDI' ? 'bg-[var(--d-50)] text-[var(--d-700)]' : 'bg-[var(--gold-soft)] text-[var(--gold-deep)]'}`}>
                                {STATUS_LOKAL[order.durum] || order.durum}
                            </span>
                        </div>
                    </div>

                    <table className="w-full text-sm mt-6" style={{ color: 'var(--d-text)' }}>
                        <thead>
                            <tr className="text-left text-[11px] uppercase tracking-wider" style={{ color: 'var(--d-muted)', borderBottom: '1px solid var(--d-line)' }}>
                                <th className="py-2.5 font-bold">Barangan</th>
                                <th className="py-2.5 font-bold text-center">Kuantiti</th>
                                <th className="py-2.5 font-bold text-right">Harga</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((k, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid var(--d-line)' }}>
                                    <td className="py-3">
                                        <div className="font-semibold" style={{ color: 'var(--d-ink)' }}>{k.urunAd || k.urun?.ad || 'Produk'}</div>
                                        {k.secilenRenk && <div className="text-xs" style={{ color: 'var(--d-muted)' }}>Warna: {k.secilenRenk}</div>}
                                    </td>
                                    <td className="py-3 text-center">{k.adet ?? k.kuantiti ?? 1}</td>
                                    <td className="py-3 text-right font-mono">{rm(k.toplamFiyat)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="flex justify-end mt-5">
                        <div className="w-full max-w-xs text-sm grid gap-1.5" style={{ color: 'var(--d-text)' }}>
                            <div className="flex justify-between"><span>Jumlah Kecil</span><span className="font-mono">{rm(order.araToplam ?? order.toplamTutar)}</span></div>
                            <div className="flex justify-between"><span>Penghantaran</span><span className="font-mono">{rm(order.kargoUcreti)}</span></div>
                            {pointsUsed > 0 && <div className="flex justify-between"><span>Diskaun Points</span><span className="font-mono">− {rm(pointsUsed)}</span></div>}
                            <div className="flex justify-between font-black text-base pt-2 mt-1 border-t-2" style={{ color: 'var(--d-ink)', borderColor: 'var(--d-ink)' }}>
                                <span>Jumlah</span><span className="font-mono">{rm(order.toplamTutar)}</span>
                            </div>
                        </div>
                    </div>

                    {order.kargoTakipNo && (
                        <div className="mt-6 text-xs p-3 rounded-xl" style={{ background: 'var(--d-surface)', color: 'var(--d-text)' }}>
                            Penjejakan: <b>{order.kargoFirmasi || 'Kurier'}</b> • No. Pos: <b className="font-mono">{order.kargoTakipNo}</b>
                        </div>
                    )}

                    <div className="mt-8 pt-5 border-t text-center text-[11px]" style={{ color: 'var(--d-muted)', borderColor: 'var(--d-line)' }}>
                        Terima kasih menyokong kilang tempatan! • Sebarang pertanyaan: hubungi kami dalam 48 jam pesanan • Terima kasih
                    </div>
                </div>

                <div className="text-center text-xs mt-4 print:hidden" style={{ color: 'var(--d-muted)' }}>
                    Untuk simpan sebagai PDF: pilih "Save as PDF" dalam dialog cetak.
                </div>
            </div>
        </div>
    );
}

export default ReceiptPage;