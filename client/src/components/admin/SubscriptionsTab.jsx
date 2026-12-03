import { useState, useEffect, useCallback } from 'react';
import { Repeat, RefreshCw, SkipForward, XCircle, Search, Package, AlertCircle } from 'lucide-react';
import api from '../../lib/axios';

const STATUS_LABEL = {
    AKTIF: 'Aktif',
    DIBATALKAN: 'Dibatalkan',
};

const FREKUENSI_LABEL = {
    BULANAN: 'Bulanan',
    '2_MINGGU': 'Setiap 2 Minggu',
};

export function SubscriptionsTab() {
    const [subs, setSubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('SEMUA');
    const [search, setSearch] = useState('');
    const [confirmAction, setConfirmAction] = useState(null);
    const [acting, setActing] = useState(false);
    const [notice, setNotice] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/api/v1/admin/subscriptions');
            if (res.data?.status === 'success') {
                setSubs(res.data.data || []);
            } else {
                setError(res.data?.errorMessage || 'Gagal memuatkan senarai langganan.');
            }
        } catch (err) {
            setError(err?.response?.data?.errorMessage || 'Gagal memuatkan senarai langganan.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const filtered = subs.filter(s => {
        if (statusFilter !== 'SEMUA' && s.status !== statusFilter) return false;
        const q = search.trim().toLowerCase();
        if (q && !`${s.eposta} ${s.ad} ${s.soyad}`.toLowerCase().includes(q)) return false;
        return true;
    });

    const runAction = async () => {
        if (!confirmAction) return;
        setActing(true);
        try {
            const { id, type } = confirmAction;
            const res = await api.post(`/api/v1/admin/subscriptions/${id}/${type}`, {});
            if (res.data?.status === 'success') {
                setNotice(type === 'skip' ? 'Penghantaran seterusnya dilangkau.' : 'Langganan dibatalkan.');
                setConfirmAction(null);
                load();
            } else {
                setError(res.data?.errorMessage || 'Tindakan gagal.');
            }
        } catch (err) {
            setError(err?.response?.data?.errorMessage || 'Tindakan gagal.');
        } finally {
            setActing(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                        <Repeat className="text-amber-400" size={28} /> Pengurusan Langganan
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Pelan Jimat Langganan Kilang — kotak berkala pelanggan (subscribe &amp; save).</p>
                </div>
                <button
                    type="button"
                    onClick={load}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-bold transition cursor-pointer self-start"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    <span>Muat Semula</span>
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="search"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Cari e-mel atau nama pelanggan..."
                        className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                    />
                </div>
                <div className="flex gap-2">
                    {['SEMUA', 'AKTIF', 'DIBATALKAN'].map(s => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                statusFilter === s
                                    ? 'bg-amber-500 text-slate-950'
                                    : 'bg-slate-900 text-slate-400 border border-white/10 hover:text-white'
                            }`}
                        >
                            {s === 'SEMUA' ? 'Semua' : STATUS_LABEL[s]}
                        </button>
                    ))}
                </div>
            </div>

            {notice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">{notice}</div>
            )}
            {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
                    <AlertCircle size={14} /> {error}
                </div>
            )}

            {loading ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
                    <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-amber-400" />
                    Memuatkan langganan...
                </div>
            ) : filtered.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
                    <Package size={36} className="mx-auto text-slate-600 mb-3" />
                    <h3 className="text-lg font-bold text-white">Tiada Langganan Dijumpai</h3>
                    <p className="text-xs text-slate-500 mt-1">Langganan baharu akan muncul di sini apabila pelanggan melanggan kotak berkala.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(s => (
                        <div key={s.id} className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className="font-bold text-white text-sm truncate">{s.ad} {s.soyad}</span>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                        s.status === 'AKTIF' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                                    }`}>
                                        {STATUS_LABEL[s.status] || s.status}
                                    </span>
                                    {s.skipSeterusnya && s.status === 'AKTIF' && (
                                        <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-amber-500/15 text-amber-400">Skip bulan hadapan</span>
                                    )}
                                </div>
                                <div className="text-xs text-slate-400 font-mono truncate">{s.eposta}</div>
                                <div className="text-xs text-slate-500 mt-2 space-y-0.5">
                                    <div className="truncate">
                                        {s.items?.map(i => `${i.urun?.ad || 'Produk'} × ${i.kuantiti}`).join(', ') || 'Tiada item'}
                                    </div>
                                    <div>
                                        Penghantaran seterusnya: <strong className="text-amber-400">{s.tarikhSeterusnya ? new Date(s.tarikhSeterusnya).toLocaleDateString('ms-MY') : '-'}</strong>
                                        {' • '}{FREKUENSI_LABEL[s.frekuensi] || s.frekuensi}
                                        {' • '}Diskaun {s.diskaunPeratus}%
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <div className="text-right font-mono">
                                    <div className="text-lg font-black text-emerald-400">RM {Number(s.jumlahAkhir || 0).toFixed(2)}</div>
                                    <div className="text-[10px] text-slate-500">setiap penghantaran</div>
                                </div>
                                {s.status === 'AKTIF' && (
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ id: s.id, type: 'skip', email: s.eposta })}
                                            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs text-slate-200 font-bold flex items-center gap-1.5 transition cursor-pointer"
                                        >
                                            <SkipForward size={14} /> Langkau
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ id: s.id, type: 'cancel', email: s.eposta })}
                                            className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs text-rose-400 font-bold flex items-center gap-1.5 transition cursor-pointer"
                                        >
                                            <XCircle size={14} /> Batal
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {confirmAction && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => !acting && setConfirmAction(null)}>
                    <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
                        <h3 className="font-black text-lg text-white mb-2">
                            {confirmAction.type === 'skip' ? 'Langkau Penghantaran?' : 'Batalkan Langganan?'}
                        </h3>
                        <p className="text-sm text-slate-400 mb-5">
                            {confirmAction.type === 'skip'
                                ? `Penghantaran seterusnya untuk ${confirmAction.email} akan dilangkau sekali.`
                                : `Langganan ${confirmAction.email} akan dibatalkan kekal. Tindakan ini tidak boleh diundur.`}
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmAction(null)}
                                disabled={acting}
                                className="flex-1 border border-white/10 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 text-sm font-bold cursor-pointer"
                            >
                                Kembali
                            </button>
                            <button
                                type="button"
                                onClick={runAction}
                                disabled={acting}
                                className={`flex-1 py-2.5 rounded-xl text-sm font-black cursor-pointer ${
                                    confirmAction.type === 'skip'
                                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                        : 'bg-rose-500 hover:bg-rose-400 text-white'
                                }`}
                            >
                                {acting ? 'Memproses...' : confirmAction.type === 'skip' ? 'Ya, Langkau' : 'Ya, Batalkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SubscriptionsTab;