import { useState, useEffect, useCallback } from 'react';
import { Plug, Save, Zap, CheckCircle, XCircle, RefreshCw, ExternalLink, ShieldAlert } from 'lucide-react';
import api, { getApiUrl } from '../../lib/axios';

const API_BASE = getApiUrl() || (typeof window !== 'undefined' ? window.location.origin : '');

const SOURCE_BADGE = {
    db: { label: 'Diset di Dashboard', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    env: { label: 'Secret CLI (wrangler)', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    tiada: { label: 'Belum Diset', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' }
};

function StatusBadge({ source }) {
    const b = SOURCE_BADGE[source] || SOURCE_BADGE.tiada;
    return <span className={`text-[10px] px-2 py-0.5 rounded-full font-black border ${b.cls}`}>{b.label}</span>;
}

function TestResult({ result }) {
    if (!result) return null;
    return (
        <div className={`mt-3 p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
            result.ok ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
        }`}>
            {result.ok ? <CheckCircle size={14} /> : <XCircle size={14} />}
            {result.message}
        </div>
    );
}

export function IntegrationsTab() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState('');
    const [testing, setTesting] = useState('');
    const [testResults, setTestResults] = useState({});
    const [error, setError] = useState('');

    const [ty, setTy] = useState({ userSecretKey: '', categoryCode: '', baseUrl: '' });
    const [ep, setEp] = useState({ clientId: '', clientSecret: '' });

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/api/v1/admin/integrations');
            if (res.data?.status === 'success') {
                setData(res.data.data);
                setTy(p => ({ ...p, categoryCode: res.data.data.toyyibpay?.categoryCode || '', baseUrl: res.data.data.toyyibpay?.baseUrl || '' }));
            } else {
                setError(res.data?.errorMessage || 'Gagal memuatkan status integrasi.');
            }
        } catch (err) {
            setError(err?.response?.data?.errorMessage || 'Gagal memuatkan status integrasi.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const save = async (provider, payload) => {
        setSaving(provider);
        setError('');
        try {
            const res = await api.put(`/api/v1/admin/integrations/${provider}`, payload);
            if (res.data?.status === 'success') {
                setTy(p => ({ ...p, userSecretKey: '' }));
                setEp(p => ({ ...p, clientId: '', clientSecret: '' }));
                await load();
            } else {
                setError(res.data?.errorMessage || 'Gagal menyimpan.');
            }
        } catch (err) {
            setError(err?.response?.data?.errorMessage || 'Gagal menyimpan.');
        } finally {
            setSaving('');
        }
    };

    const test = async (provider) => {
        setTesting(provider);
        try {
            const res = await api.post(`/api/v1/admin/integrations/test/${provider}`);
            setTestResults(p => ({ ...p, [provider]: res.data }));
        } catch (err) {
            setTestResults(p => ({ ...p, [provider]: { ok: false, message: err?.response?.data?.errorMessage || 'Ujian gagal (litar pintas pelayan).' } }));
        } finally {
            setTesting('');
        }
    };

    if (loading) {
        return (
            <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
                <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-amber-400" />
                Memuatkan status integrasi...
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                        <Plug className="text-amber-400" size={28} /> Integrasi Pembayaran &amp; Kurier
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Masukkan sendiri kunci API di sini — tiada arahan CLI diperlukan. Nilai disimpan <strong className="text-slate-300">terenkripsi (AES-256-GCM)</strong> dan tidak dipaparkan semula selepas disimpan.
                    </p>
                </div>
                <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-bold transition cursor-pointer self-start">
                    <RefreshCw size={14} /> <span>Segar Semak</span>
                </button>
            </div>

            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <span>Kunci baharu mengatasi secret CLI apabila diset. Perubahan berkuat kuasa sehingga 60 saat (cache pelayan). Hanya superadmin boleh melihat &amp; mengubah bahagian ini.</span>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">{error}</div>
            )}

            {/* ── Kad ToyyibPay ── */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-black text-white">ToyyibPay (FPX &amp; Kad)</h2>
                    <StatusBadge source={data?.toyyibpay?.source} />
                    {data?.toyyibpay?.updatedAt && <span className="text-[10px] text-slate-500 font-mono">Dikemas kini: {data.toyyibpay.updatedAt}</span>}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">User Secret Key</label>
                        <input
                            type="password"
                            value={ty.userSecretKey}
                            onChange={e => setTy({ ...ty, userSecretKey: e.target.value })}
                            placeholder={data?.toyyibpay?.userSecretKeyMask ? `${data.toyyibpay.userSecretKeyMask} — kosongkan untuk kekalkan` : 'Tempel kunci baru di sini'}
                            autoComplete="off"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Category Code</label>
                        <input
                            type="text"
                            value={ty.categoryCode}
                            onChange={e => setTy({ ...ty, categoryCode: e.target.value })}
                            placeholder="cth. b4gn1lj7"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 font-mono"
                        />
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => save('toyyibpay', {
                            ...(ty.userSecretKey.trim() ? { userSecretKey: ty.userSecretKey.trim() } : {}),
                            categoryCode: ty.categoryCode.trim(),
                            baseUrl: ty.baseUrl.trim()
                        })}
                        disabled={!!saving || (!ty.userSecretKey.trim() && !ty.categoryCode.trim())}
                        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                        <Save size={14} /> {saving === 'toyyibpay' ? 'Menyimpan...' : 'Simpan Kunci'}
                    </button>
                    <button
                        onClick={() => test('toyyibpay')}
                        disabled={!!testing}
                        className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-bold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                        <Zap size={14} /> {testing === 'toyyibpay' ? 'Menguji...' : 'Uji Sambungan'}
                    </button>
                </div>
                <TestResult result={testResults.toyyibpay} />
            </div>

            {/* ── Kad EasyParcel ── */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-black text-white">EasyParcel (Penghantaran)</h2>
                    <StatusBadge source={data?.easyparcel?.source} />
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black border ${
                        data?.easyparcel?.oauthConnected
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border-white/10'
                    }`}>
                        {data?.easyparcel?.oauthConnected ? 'OAuth Disambung' : 'OAuth Belum Disambung'}
                    </span>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Client ID</label>
                        <input
                            type="text"
                            value={ep.clientId}
                            onChange={e => setEp({ ...ep, clientId: e.target.value })}
                            placeholder={data?.easyparcel?.clientIdMask ? `${data.easyparcel.clientIdMask} — kosongkan untuk kekalkan` : 'Tempel Client ID'}
                            autoComplete="off"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 font-mono"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Client Secret</label>
                        <input
                            type="password"
                            value={ep.clientSecret}
                            onChange={e => setEp({ ...ep, clientSecret: e.target.value })}
                            placeholder={data?.easyparcel?.clientSecretMask ? `${data.easyparcel.clientSecretMask} — kosongkan untuk kekalkan` : 'Tempel kunci baru di sini'}
                            autoComplete="off"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                        />
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => save('easyparcel', {
                            ...(ep.clientId.trim() ? { clientId: ep.clientId.trim() } : {}),
                            ...(ep.clientSecret.trim() ? { clientSecret: ep.clientSecret.trim() } : {})
                        })}
                        disabled={!!saving || (!ep.clientId.trim() && !ep.clientSecret.trim())}
                        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                        <Save size={14} /> {saving === 'easyparcel' ? 'Menyimpan...' : 'Simpan Kunci'}
                    </button>
                    <button
                        onClick={() => test('easyparcel')}
                        disabled={!!testing}
                        className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-bold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                        <Zap size={14} /> {testing === 'easyparcel' ? 'Menguji...' : 'Uji Sambungan'}
                    </button>
                    <a
                        href={`${API_BASE}/api/v1/easyparcel/connect`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 font-bold px-5 py-2.5 rounded-xl text-xs transition"
                    >
                        <ExternalLink size={14} /> Sambung EasyParcel (OAuth)
                    </a>
                </div>
                <TestResult result={testResults.easyparcel} />
            </div>
        </div>
    );
}

export default IntegrationsTab;