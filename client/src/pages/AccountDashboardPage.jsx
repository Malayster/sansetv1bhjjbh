import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
    Sparkles, ShoppingBag, Repeat, Star, Settings as SettingsIcon, Package,
    Heart, LogIn, LogOut, Copy, Check, CheckCircle, Clock, Truck, XCircle,
    RefreshCw, ChevronRight, Gift, BadgePercent
} from 'lucide-react';
import SEO from '../components/SEO';
import api, { getApiUrl } from '../lib/axios';
import { authClient } from '../lib/authClient';
import { useCart } from '../context/CartContext';
import { PointsHistory } from '../components/PointsHistory';

const TABS = [
    { id: 'ringkasan', label: 'Ringkasan', icon: Sparkles },
    { id: 'tawaran', label: 'Tawaran', icon: BadgePercent },
    { id: 'pes', label: 'Pes Saya', icon: Package },
    { id: 'langganan', label: 'Langganan', icon: Repeat },
    { id: 'points', label: 'Points', icon: Star },
    { id: 'tetapan', label: 'Tetapan', icon: SettingsIcon },
];

const STATUS_LOKAL = {
    BEKLEMEDE: { label: 'Menunggu Bayaran', cls: 'badge-gold' },
    HAZIRLANIYOR: { label: 'Sedang Disediakan', cls: 'badge-brand' },
    KARGOLANDI: { label: 'Dihantar', cls: 'badge-brand' },
    TAMAMLANDI: { label: 'Selesai', cls: 'badge-brand' },
    IPTAL_EDILDI: { label: 'Dibatalkan', cls: 'badge-danger' },
};

const rm = (n) => `RM ${Number(n || 0).toFixed(2)}`;
const tarikh = (d) => d ? new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/* ───────────────────────── Kad produk (Tawaran / Kegemaran) ───────────────────────── */
function ProductCard({ p, liked, onToggleLike }) {
    const harga = Number(p.indirimliFiyat || p.fiyat) || 0;
    const asal = Number(p.fiyat) || 0;
    const jimatPct = p.indirimliFiyat && asal > 0 ? Math.round((1 - harga / asal) * 100) : 0;
    return (
        <div className="card card-hover relative p-4 flex flex-col">
            <button
                onClick={() => onToggleLike(p.id)}
                aria-label={liked ? 'Buang dari kegemaran' : 'Simpan ke kegemaran'}
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full grid place-items-center border transition cursor-pointer"
                style={{
                    borderColor: liked ? 'transparent' : 'var(--d-line)',
                    background: liked ? 'var(--d-700)' : '#fff',
                    color: liked ? '#fff' : 'var(--d-muted)'
                }}
            >
                <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            </button>
            <Link to={`/produk/${p.slug || p.id}`} className="block">
                <div className="rounded-xl overflow-hidden mb-3" style={{ background: 'var(--d-surface)' }}>
                    {p.resimUrl
                        ? <img src={p.resimUrl} alt={p.ad} className="w-full h-32 object-contain p-2" loading="lazy" />
                        : <div className="w-full h-32 grid place-items-center text-3xl" style={{ color: 'var(--d-200)' }}>📦</div>}
                </div>
                <div className="font-bold text-sm leading-snug line-clamp-2" style={{ color: 'var(--d-ink)' }}>{p.ad}</div>
            </Link>
            <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                <div>
                    <div className="font-black" style={{ color: 'var(--d-700)' }}>{rm(harga)}</div>
                    {jimatPct > 0 && (
                        <div className="text-[11px] flex items-center gap-1">
                            <s style={{ color: 'var(--d-muted)' }}>{rm(asal)}</s>
                            <span className="font-bold" style={{ color: 'var(--gold-deep)' }}>−{jimatPct}%</span>
                        </div>
                    )}
                </div>
                <Link to={`/produk/${p.slug || p.id}`} className="btn btn-primary btn-sm">Beli</Link>
            </div>
        </div>
    );
}

/* ───────────────────────── Tab: Ringkasan ───────────────────────── */
function RingkasanTab({ overview, wishlist, setWishlist, recentOrders, goTab }) {
    const stats = [
        { label: 'Points Anda', value: overview?.points ?? 0, sub: '1 point = RM1', icon: Star, to: 'points' },
        { label: 'Pes Saya', value: overview?.pesananBilang ?? 0, sub: `${overview?.pesananSelesai ?? 0} selesai`, icon: Package, to: 'pes' },
        { label: 'Langganan Aktif', value: overview?.langgananAktif ?? 0, sub: 'Pelan Jimat', icon: Repeat, to: 'langganan' },
        { label: 'Tawaran Buka', value: '🔥', sub: 'Promo kilang', icon: BadgePercent, to: 'tawaran' },
    ];
    const toggleLike = async (id) => {
        const liked = wishlist.some(w => w.urunId === id);
        setWishlist(prev => liked ? prev.filter(w => w.urunId !== id) : [...prev, { urunId: id, _pending: true }]);
        try {
            if (liked) await api.delete(`/api/v1/wishlist/${id}`);
            else await api.post(`/api/v1/wishlist/${id}`);
        } catch { /* revert */ }
        finally {
            api.get('/api/v1/wishlist').then(r => setWishlist(r.data?.data || [])).catch(() => {});
        }
    };
    return (
        <div className="grid gap-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {stats.map(s => (
                    <button key={s.label} onClick={() => goTab(s.to)} className="card card-hover p-4 text-left cursor-pointer">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--d-muted)' }}>
                            <s.icon size={14} style={{ color: 'var(--gold-deep)' }} /> {s.label}
                        </div>
                        <div className="text-2xl font-black mt-1" style={{ color: 'var(--d-ink)' }}>{s.value}</div>
                        <div className="text-[11px]" style={{ color: 'var(--d-muted)' }}>{s.sub}</div>
                    </button>
                ))}
            </div>

            {overview?.pesananAktif > 0 && (
                <div className="card p-4 flex items-center gap-3" style={{ borderColor: 'var(--gold-line)', background: 'var(--gold-soft)' }}>
                    <Clock size={18} style={{ color: 'var(--gold-deep)' }} />
                    <div className="text-sm font-semibold" style={{ color: 'var(--d-ink)' }}>
                        Anda mempunyai {overview.pesananAktif} pesanan sedang berjalan.
                    </div>
                    <button onClick={() => goTab('pes')} className="ml-auto text-xs font-bold cursor-pointer" style={{ color: 'var(--d-700)' }}>Lihat →</button>
                </div>
            )}

            <section>
                <h3 className="font-black text-lg mb-3" style={{ color: 'var(--d-ink)' }}>Beli Terakhir</h3>
                {recentOrders.length === 0 ? (
                    <div className="card p-6 text-center text-sm" style={{ color: 'var(--d-muted)' }}>
                        Tiada pesanan lagi. <Link to="/kedai" className="font-bold" style={{ color: 'var(--d-700)' }}>Mula berbelanja →</Link>
                    </div>
                ) : (
                    <div className="grid gap-2">
                        {recentOrders.map(o => (
                            <Link key={o.id} to="/langganan" onClick={(e) => { e.preventDefault(); goTab('pes'); }}
                                className="card card-hover p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="font-bold text-sm truncate" style={{ color: 'var(--d-ink)' }}>
                                        {o.kalemler?.[0]?.urunAd || o.siparisNumarasi}{(o.kalemler?.length || 0) > 1 ? ` +${o.kalemler.length - 1} lagi` : ''}
                                    </div>
                                    <div className="text-xs mt-0.5" style={{ color: 'var(--d-muted)' }}>{tarikh(o.olusturulmaTarihi)} • {rm(o.toplamTutar)}</div>
                                </div>
                                <span className={`badge ${STATUS_LOKAL[o.durum]?.cls || 'badge-brand'}`}>{STATUS_LOKAL[o.durum]?.label || o.durum}</span>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <h3 className="font-black text-lg mb-3" style={{ color: 'var(--d-ink)' }}>Kegemaran Saya</h3>
                {wishlist.length === 0 ? (
                    <div className="card p-5 text-center text-sm" style={{ color: 'var(--d-muted)' }}>
                        Tekan <Heart size={13} className="inline -mt-0.5" /> pada mana-mana produk untuk simpan di sini.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {wishlist.slice(0, 4).map(w => w.urun && (
                            <ProductCard key={w.urunId} p={w.urun} liked onToggleLike={toggleLike} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

/* ───────────────────────── Tab: Tawaran ───────────────────────── */
function TawaranTab({ products, wishlist, setWishlist }) {
    const likedIds = useMemo(() => new Set(wishlist.map(w => w.urunId)), [wishlist]);
    const toggleLike = async (id) => {
        const liked = likedIds.has(id);
        setWishlist(prev => liked ? prev.filter(w => w.urunId !== id) : [...prev, { urunId: id, urun: products.find(p => p.id === id) }]);
        try {
            if (liked) await api.delete(`/api/v1/wishlist/${id}`);
            else await api.post(`/api/v1/wishlist/${id}`);
        } finally {
            api.get('/api/v1/wishlist').then(r => setWishlist(r.data?.data || [])).catch(() => {});
        }
    };
    const deals = products.filter(p => p.firsatUrunu || (p.indirimliFiyat && Number(p.indirimliFiyat) < Number(p.fiyat)));
    const picks = products.filter(p => p.oneCikan);
    const fresh = products.filter(p => p.yeniUrun);
    const sections = [
        { title: '🔥 Jatuh Harga', items: deals },
        { title: '⭐ Pilihan Ramai', items: picks },
        { title: '✨ Terbaru Dari Kilang', items: fresh },
    ].filter(s => s.items.length > 0);
    const grid = sections.length ? sections : [{ title: 'Semua Produk', items: products.slice(0, 12) }];
    return (
        <div className="grid gap-7">
            <div className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={{ borderColor: 'var(--d-200)', background: 'linear-gradient(135deg, var(--d-50), #fff 60%)' }}>
                <Gift size={30} style={{ color: 'var(--gold-deep)' }} className="shrink-0" />
                <div>
                    <div className="font-black" style={{ color: 'var(--d-ink)' }}>Diskaun ahli menanti anda</div>
                    <div className="text-sm" style={{ color: 'var(--d-text)' }}>Bina box berkala — jimat sehingga 15% setiap bulan + points pada setiap belian.</div>
                </div>
                <Link to="/bina-box" className="btn btn-gold btn-sm ml-auto whitespace-nowrap">Bina Box Sekarang</Link>
            </div>
            {grid.map(s => (
                <section key={s.title}>
                    <h3 className="font-black text-lg mb-3" style={{ color: 'var(--d-ink)' }}>{s.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {s.items.slice(0, 8).map(p => (
                            <ProductCard key={p.id} p={p} liked={likedIds.has(p.id)} onToggleLike={toggleLike} />
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

/* ───────────────────────── Tab: Pes Saya ───────────────────────── */
function PesTab({ orders, loading, onBuyAgain }) {
    if (loading) return <div className="p-8 text-center"><RefreshCw className="animate-spin mx-auto" style={{ color: 'var(--d-600)' }} /></div>;
    if (orders.length === 0) return (
        <div className="card p-10 text-center">
            <ShoppingBag size={34} className="mx-auto mb-3" style={{ color: 'var(--d-300)' }} />
            <div className="font-black text-lg" style={{ color: 'var(--d-ink)' }}>Belum ada pesanan</div>
            <p className="text-sm mt-1 mb-5" style={{ color: 'var(--d-muted)' }}>Setiap belian anda akan tersimpan di sini bersama resit & penjejakan.</p>
            <Link to="/kedai" className="btn btn-primary">Ke Kedai</Link>
        </div>
    );
    return (
        <div className="grid gap-3">
            {orders.map(o => (
                <div key={o.id} className="card p-5">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="font-black text-sm" style={{ color: 'var(--d-ink)' }}>#{o.siparisNumarasi}</span>
                        <span className={`badge ${STATUS_LOKAL[o.durum]?.cls || 'badge-brand'}`}>{STATUS_LOKAL[o.durum]?.label || o.durum}</span>
                        <span className="text-xs ml-auto" style={{ color: 'var(--d-muted)' }}>{tarikh(o.olusturulmaTarihi)}</span>
                    </div>
                    <div className="text-sm mb-3" style={{ color: 'var(--d-text)' }}>
                        {o.kalemler?.map(k => `${k.urunAd} × ${k.adet}`).join(', ') || '—'}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-black mr-auto" style={{ color: 'var(--d-700)' }}>{rm(o.toplamTutar)}</span>
                        {o.kargoTakipNo && (
                            <span className="text-xs font-semibold inline-flex items-center gap-1 mr-1" style={{ color: 'var(--d-muted)' }}>
                                <Truck size={13} /> {o.kargoFirmasi} • {o.kargoTakipNo}
                            </span>
                        )}
                        <Link to={`/jejak-pesanan?token=${encodeURIComponent(o.takipTokeni)}`} className="btn btn-quiet btn-sm">Jejak</Link>
                        {o.odemeDurumu === 'SUCCESS' && (
                            <Link to={`/resit/${encodeURIComponent(o.takipTokeni)}`} className="btn btn-quiet btn-sm">Resit</Link>
                        )}
                        <button onClick={() => onBuyAgain(o)} className="btn btn-primary btn-sm">Beli Lagi</button>
                    </div>
                </div>
            ))}
        </div>
    );
}

/* ───────────────────────── Tab: Langganan (dipindah dari halaman lama) ───────────────────────── */
function LanggananTab({ legacyEmail, legacyToken }) {
    const [subs, setSubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            let subData;
            if (legacyEmail && legacyToken) {
                const r = await fetch(`${getApiUrl()}/api/v1/subscriptions/me?eposta=${encodeURIComponent(legacyEmail)}&token=${encodeURIComponent(legacyToken)}`).catch(() => null);
                subData = r ? await r.json().catch(() => ({})) : {};
            } else {
                const res = await api.get('/api/v1/subscriptions/me');
                subData = res.data;
            }
            if (subData?.status === 'success') {
                setSubs(subData.data || []);
                if ((subData.data || []).length === 0) setMessage(legacyEmail ? 'Tiada langganan pada pautan ini.' : 'Tiada langganan aktif. Jom bina box pertama anda!');
            } else {
                setMessage(subData?.errorMessage || 'Gagal memuatkan.');
            }
        } catch {
            setMessage('Gagal memuatkan data.');
        } finally {
            setLoading(false);
        }
    }, [legacyEmail, legacyToken]);

    useEffect(() => { load(); }, [load]);

    const action = async (id, type) => {
        setLoading(true);
        try {
            const res = await api.post(`/api/v1/subscriptions/${id}/${type}`, legacyToken ? { token: legacyToken } : {});
            if (res.data.status === 'success') {
                setMessage(type === 'skip' ? 'Bulan seterusnya dilangkau.' : 'Langganan dibatalkan.');
                load();
            } else setMessage(res.data.errorMessage || 'Ralat');
        } catch (err) {
            setMessage(err?.response?.data?.errorMessage || 'Ralat tindakan.');
        } finally { setLoading(false); }
    };

    return (
        <div className="grid gap-3">
            {legacyEmail && !subs.length === false && (
                <div className="card p-3 text-xs flex items-center gap-2" style={{ borderColor: 'var(--gold-line)', background: 'var(--gold-soft)', color: 'var(--d-text)' }}>
                    Anda melihat langganan melalui pautan lama (e-mel + token). <Link className="font-bold" style={{ color: 'var(--d-700)' }} to="/log-masuk">Log masuk</Link> untuk akses penuh.
                </div>
            )}
            {message && <div className="card p-3 text-xs font-mono" style={{ color: 'var(--d-text)' }}>{message}</div>}
            {loading ? (
                <div className="p-8 text-center"><RefreshCw className="animate-spin mx-auto" style={{ color: 'var(--d-600)' }} /></div>
            ) : subs.length === 0 ? (
                <div className="card p-10 text-center">
                    <Repeat size={34} className="mx-auto mb-3" style={{ color: 'var(--d-300)' }} />
                    <div className="font-black text-lg" style={{ color: 'var(--d-ink)' }}>Tiada Langganan Aktif</div>
                    <p className="text-sm mt-1 mb-5" style={{ color: 'var(--d-muted)' }}>Jimat sehingga 15% dengan penghantaran box bulanan terus dari kilang.</p>
                    <Link to="/bina-box" className="btn btn-gold">Bina Box & Langgan</Link>
                </div>
            ) : subs.map(s => (
                <div key={s.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="font-bold" style={{ color: 'var(--d-ink)' }}>{s.items?.[0]?.urun?.ad || 'Produk Langganan'}</div>
                        <div className="text-xs mt-1" style={{ color: 'var(--d-muted)' }}>
                            Seterusnya: <b style={{ color: 'var(--d-700)' }}>{tarikh(s.tarikhSeterusnya)}</b> •
                            Status: <b>{s.status}</b>{s.skipSeterusnya ? ' (skip bulan hadapan)' : ''} • Jimat {s.diskaunPeratus}%
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => action(s.id, 'skip')} disabled={loading} className="btn btn-quiet btn-sm"><ChevronRight size={13} /> Langkau</button>
                        <button onClick={() => action(s.id, 'cancel')} disabled={loading} className="btn btn-danger btn-sm"><XCircle size={13} /> Batal</button>
                    </div>
                </div>
            ))}
        </div>
    );
}

/* ───────────────────────── Tab: Points ───────────────────────── */
function PointsTab({ points, loading }) {
    if (loading || !points) return <div className="p-8 text-center"><RefreshCw className="animate-spin mx-auto" style={{ color: 'var(--d-600)' }} /></div>;
    return (
        <div className="grid gap-4">
            <div className="card p-6 text-center">
                <div className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--gold-deep)' }}>Baki Points Ganjaran</div>
                <div className="text-5xl font-black my-2" style={{ color: 'var(--d-700)' }}>{points.baki || 0}</div>
                <div className="text-xs" style={{ color: 'var(--d-muted)' }}>1 point = RM1 diskaun semasa checkout (semasa log masuk)</div>
                <div className="flex justify-center gap-6 mt-4 text-sm">
                    <div><b style={{ color: 'var(--d-ink)' }}>{points.jumlahDiperoleh || 0}</b> <span style={{ color: 'var(--d-muted)' }}>diperoleh</span></div>
                    <div><b style={{ color: 'var(--d-ink)' }}>{points.jumlahDigunakan || 0}</b> <span style={{ color: 'var(--d-muted)' }}>digunakan</span></div>
                </div>
            </div>
            <div className="card p-5">
                <h3 className="font-black mb-3" style={{ color: 'var(--d-ink)' }}>Sejarah Transaksi</h3>
                {points.log?.length ? <PointsHistory logs={points.log} /> : <div className="text-sm" style={{ color: 'var(--d-muted)' }}>Tiada transaksi lagi.</div>}
            </div>
            <div className="card p-5">
                <h3 className="font-black mb-2" style={{ color: 'var(--d-ink)' }}>Cara Kumpul Points</h3>
                <ul className="text-sm grid gap-1.5" style={{ color: 'var(--d-text)', listStyle: 'none', padding: 0, margin: 0 }}>
                    <li>• Setiap belian = 1 point per RM1</li>
                    <li>• Langgann box bulanan = points setiap penghantaran</li>
                    <li>• Rujuk kawan = 10 points masing-masing (tab Tetapan)</li>
                </ul>
            </div>
        </div>
    );
}

/* ───────────────────────── Tab: Tetapan ───────────────────────── */
function TetapanTab({ user, referral, onSaved }) {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', alamat: user?.alamat || '' });
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [copied, setCopied] = useState(false);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true); setMsg('');
        try {
            const res = await authClient.updateUser({ name: form.name, phone: form.phone, alamat: form.alamat });
            if (res?.error) throw new Error(res.error.message || 'Gagal');
            setMsg('Profil dikemas kini ✓');
            onSaved?.();
        } catch (err) {
            setMsg(err.message || 'Gagal mengemas kini. Cuba lagi.');
        } finally { setSaving(false); }
    };

    const shareText = encodeURIComponent(`Salam! Guna kod saya ${referral?.kod || ''} di DIN'O EMPIRE — kedua-dua dapat 10 points: ${referral?.link || 'https://dinoempire.my'}`);

    return (
        <div className="grid gap-4 max-w-xl">
            <form onSubmit={save} className="card p-5 grid gap-4">
                <h3 className="font-black text-lg" style={{ color: 'var(--d-ink)' }}>Profil Saya</h3>
                <div>
                    <label className="label">Nama</label>
                    <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div>
                    <label className="label">E-mel (Google — tidak boleh diubah)</label>
                    <input className="input" value={user?.email || ''} disabled style={{ opacity: .7 }} />
                </div>
                <div>
                    <label className="label">No. Telefon</label>
                    <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="012-345 6789" />
                </div>
                <div>
                    <label className="label">Alamat Penghantaran Laziman</label>
                    <textarea className="input" rows={3} value={form.alamat} onChange={e => setForm({ ...form, alamat: e.target.value })} placeholder="No, Jalan, Bandar, Poskod" style={{ resize: 'vertical' }} />
                </div>
                {msg && <div className="text-sm font-semibold" style={{ color: msg.includes('✓') ? 'var(--d-600)' : 'var(--d-danger)' }}>{msg}</div>}
                <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Menyimpan…' : 'Simpan Profil'}</button>
            </form>

            <div className="card p-5" style={{ borderColor: 'var(--gold-line)' }}>
                <h3 className="font-black text-lg flex items-center gap-2" style={{ color: 'var(--d-ink)' }}><Gift size={18} style={{ color: 'var(--gold-deep)' }} /> Rujuk Kawan, Dapat 10 Points</h3>
                <p className="text-sm mb-3" style={{ color: 'var(--d-muted)' }}>Anda & kawan masing-masing dapat <b style={{ color: 'var(--d-700)' }}>10 points (RM10)</b> apabila kawan mendaftar dengan kod anda.</p>
                {referral?.kod ? (
                    <>
                        <div className="flex items-center gap-2 flex-wrap">
                            <code className="px-4 py-2.5 rounded-xl font-black text-lg tracking-wider" style={{ background: 'var(--d-50)', color: 'var(--d-700)', border: '1px dashed var(--d-300)' }}>{referral.kod}</code>
                            <button className="btn btn-quiet btn-sm" onClick={() => { navigator.clipboard.writeText(referral.link); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
                                {copied ? <><Check size={13} /> Disalin</> : <><Copy size={13} /> Salin Pautan</>}
                            </button>
                            <a className="btn btn-primary btn-sm" href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer">Kongsi WhatsApp</a>
                        </div>
                        <div className="text-xs mt-3" style={{ color: 'var(--d-muted)' }}>{referral.jumlahDirujuk} rakan sertai • {referral.bonusPoints} points ganjaran setakat ini</div>
                    </>
                ) : <div className="text-sm" style={{ color: 'var(--d-muted)' }}>Kod anda sedang disediakan…</div>}
            </div>

            <button
                onClick={async () => { await authClient.signOut(); navigate('/'); }}
                className="btn btn-danger self-start"><LogOut size={15} /> Log Keluar
            </button>
        </div>
    );
}

/* ───────────────────────── Halaman utama ───────────────────────── */
export function AccountDashboardPage() {
    const { data: session, isPending } = authClient.useSession();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [tab, setTab] = useState('ringkasan');
    const [overview, setOverview] = useState(null);
    const [orders, setOrders] = useState([]);
    const [points, setPoints] = useState(null);
    const [wishlist, setWishlist] = useState([]);
    const [products, setProducts] = useState([]);
    const [referral, setReferral] = useState(null);
    const [loading, setLoading] = useState(true);

    const legacyEmail = searchParams.get('email') || '';
    const legacyToken = searchParams.get('token') || '';

    useEffect(() => {
        if (!session) return;
        let alive = true;
        (async () => {
            setLoading(true);
            const [ov, or, pt, wl] = await Promise.all([
                api.get('/api/v1/account/overview').catch(() => null),
                api.get('/api/v1/orders/me').catch(() => null),
                api.get('/api/v1/points/balance').catch(() => null),
                api.get('/api/v1/wishlist').catch(() => null),
            ]);
            if (!alive) return;
            setOverview(ov?.data?.data || null);
            setOrders(or?.data?.data || []);
            setPoints(pt?.data?.data || null);
            setWishlist(wl?.data?.data || []);
            setLoading(false);
        })();
        api.get('/api/v1/products?limit=100').then(r => {
            const list = Array.isArray(r.data) ? r.data : (r.data?.data || []);
            if (alive) setProducts(list.filter(p => p.aktif !== false));
        }).catch(() => {});
        return () => { alive = false; };
    }, [session]);

    // referral: claim kod yang dibawa (?ref / localStorage) sekali sahaja
    useEffect(() => {
        if (!session) return;
        api.get('/api/v1/account/referral').then(r => setReferral(r.data?.data || null)).catch(() => {});
        const ref = localStorage.getItem('dino_ref');
        if (ref) {
            api.post('/api/v1/account/referral/claim', { kod: ref })
                .then(r => {
                    if (r.data?.status === 'success' && r.data?.data?.bonus > 0) {
                        localStorage.removeItem('dino_ref');
                        api.get('/api/v1/account/overview').then(x => setOverview(x.data?.data || null)).catch(() => {});
                    } else localStorage.removeItem('dino_ref');
                })
                .catch(() => localStorage.removeItem('dino_ref'));
        }
    }, [session]);

    const goTab = (t) => { setTab(t); window.scrollTo({ top: 0, behavior: 'smooth' }); };

    const buyAgain = (o) => {
        (o.kalemler || []).forEach(k => {
            addToCart({ id: k.urunId, ad: k.urunAd, fiyat: k.toplamFiyat / Math.max(k.adet, 1), quantity: 1, secilenRenk: k.secilenRenk || 'Standard' });
        });
        navigate('/checkout');
    };

    const refreshPoints = () => api.get('/api/v1/points/balance').then(r => setPoints(r.data?.data || null)).catch(() => {});

    if (isPending) {
        return <div className="min-h-[60vh] grid place-items-center bg-[var(--d-surface)]"><RefreshCw size={26} className="animate-spin" style={{ color: 'var(--d-600)' }} /></div>;
    }

    if (!session) {
        // Pautan lama (e-mel + token) tetap berfungsi tanpa login
        if (legacyEmail && legacyToken) {
            return (
                <div className="min-h-screen pb-16" style={{ background: 'var(--d-surface)', fontFamily: 'var(--d-font)' }}>
                    <SEO title="Pelan Langganan Anda - DIN'O EMPIRE" description="Urus langganan pek kilang anda." />
                    <div className="container-x pt-6 max-w-2xl">
                        <h1 className="text-2xl font-black mb-1" style={{ color: 'var(--d-ink)' }}>Portal Pelan Langganan Anda</h1>
                        <p className="text-sm mb-5" style={{ color: 'var(--d-muted)' }}>Mod pautan lama — <a href="/?login=1&redirect=%2Flangganan" className="font-bold" style={{ color: 'var(--d-700)' }}>log masuk</a> untuk dashboard penuh.</p>
                        <LanggananTab legacyEmail={legacyEmail} legacyToken={legacyToken} />
                    </div>
                </div>
            );
        }
        return (
            <div className="min-h-[70vh] flex items-center justify-center p-4" style={{ background: 'var(--d-surface)', fontFamily: 'var(--d-font)' }}>
                <SEO title="Akaun Saya - DIN'O EMPIRE" description="Dashboard pelanggan DIN'O EMPIRE." />
                <div className="card p-8 max-w-md w-full text-center">
                    <div className="w-14 h-14 rounded-2xl mx-auto mb-4 grid place-items-center" style={{ background: 'var(--d-50)' }}><LogIn size={26} style={{ color: 'var(--d-700)' }} /></div>
                    <h1 className="text-2xl font-black" style={{ color: 'var(--d-ink)' }}>Akaun DIN'O EMPIRE</h1>
                    <p className="text-sm mt-2 mb-6" style={{ color: 'var(--d-muted)' }}>
                        Log masuk untuk lihat tawaran khas, sejarah belian, langganan & points anda. Langganan lama dipautkan automatik ikut e-mel.
                    </p>
                    <a href="/?login=1&redirect=%2Flangganan" className="btn btn-primary btn-block">Log Masuk dengan Google</a>
                    <p className="text-xs mt-5" style={{ color: 'var(--d-muted)' }}>Belum ada akaun? Tiada daftar — guna terus akaun Google anda.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-16" style={{ background: 'var(--d-surface)', fontFamily: 'var(--d-font)' }}>
            <SEO title="Akaun Saya - DIN'O EMPIRE" description="Dashboard pelanggan: tawaran, pesanan, langganan, points." />

            {/* HEAD */}
            <div style={{ background: 'linear-gradient(135deg, var(--d-800), var(--d-900))' }} className="text-white">
                <div className="container-x py-8 md:py-10">
                    <div className="flex items-center gap-4">
                        {session.user.image
                            ? <img src={session.user.image} alt="" referrerPolicy="no-referrer" className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border-2" style={{ borderColor: 'var(--gold)' }} />
                            : <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl grid place-items-center text-xl font-black" style={{ background: 'var(--gold)' }}>{(session.user.name || '?')[0]}</div>}
                        <div className="min-w-0">
                            <div className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--gold-line)' }}>Dashboard Akaun</div>
                            <h1 className="text-xl md:text-2xl font-black truncate">Salam, {session.user.name || 'Pelanggan'}!</h1>
                            {overview?.ahliSejak && <div className="text-xs opacity-70 mt-0.5">Ahli sejak {tarikh(overview.ahliSejak)}</div>}
                        </div>
                        <div className="ml-auto text-right hidden sm:block">
                            <div className="text-3xl font-black" style={{ color: 'var(--gold-line)' }}>{points?.baki ?? (loading ? '…' : 0)}</div>
                            <div className="text-[11px] uppercase tracking-widest opacity-80">points</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* TAB NAV */}
            <div className="sticky top-[64px] z-30" style={{ background: '#fff', borderBottom: '1px solid var(--d-line)' }}>
                <div className="container-x">
                    <div className="flex gap-1 overflow-x-auto py-2 no-scrollbar">
                        {TABS.map(t => (
                            <button
                                key={t.id}
                                onClick={() => goTab(t.id)}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${tab === t.id ? '' : 'hover:bg-[var(--d-50)]'}`}
                                style={tab === t.id ? { background: 'var(--d-700)', color: '#fff' } : { color: 'var(--d-text)' }}
                            >
                                <t.icon size={15} /> {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* CONTENT */}
            <div className="container-x pt-6">
                {loading && tab !== 'langganan'
                    ? <div className="py-16 text-center"><RefreshCw size={26} className="animate-spin mx-auto" style={{ color: 'var(--d-600)' }} /></div>
                    : <>
                        {tab === 'ringkasan' && <RingkasanTab overview={overview} wishlist={wishlist} setWishlist={setWishlist} recentOrders={orders.slice(0, 3)} goTab={goTab} />}
                        {tab === 'tawaran' && <TawaranTab products={products} wishlist={wishlist} setWishlist={setWishlist} />}
                        {tab === 'pes' && <PesTab orders={orders} loading={loading} onBuyAgain={buyAgain} />}
                        {tab === 'langganan' && <LanggananTab legacyEmail={legacyEmail} legacyToken={legacyToken} />}
                        {tab === 'points' && <PointsTab points={points} loading={loading} />}
                        {tab === 'tetapan' && <TetapanTab user={session.user} referral={referral} onSaved={() => { refreshPoints(); api.get('/api/v1/account/referral').then(r => setReferral(r.data?.data || null)).catch(() => {}); }} />}
                    </>}
            </div>
        </div>
    );
}

export default AccountDashboardPage;