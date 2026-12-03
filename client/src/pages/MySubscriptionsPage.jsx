import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Package, SkipForward, XCircle, RefreshCw, Star, Sparkles, LogIn } from 'lucide-react';
import SEO from '../components/SEO';
import { PointsHistory } from '../components/PointsHistory';
import api, { getApiUrl } from '../lib/axios';
import { authClient } from '../lib/authClient';

const API = getApiUrl();

export function MySubscriptionsPage() {
  const [searchParams] = useSearchParams();
  const { data: session, isPending } = authClient.useSession();

  const legacyEmail = searchParams.get('email') || '';
  const legacyToken = searchParams.get('token') || '';
  const isLegacy = !session && Boolean(legacyEmail && legacyToken);

  const [subs, setSubs] = useState([]);
  const [points, setPoints] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      let subData;
      let ptsData = null;
      if (session) {
        const [subRes, ptsRes] = await Promise.all([
          api.get('/api/v1/subscriptions/me'),
          api.get('/api/v1/points/balance'),
        ]);
        subData = subRes.data;
        ptsData = ptsRes.data;
      } else {
        const subRes = await fetch(`${API}/api/v1/subscriptions/me?eposta=${encodeURIComponent(legacyEmail)}&token=${encodeURIComponent(legacyToken)}`);
        subData = await subRes.json();
      }

      if (subData.status === 'success') {
        setSubs(subData.data || []);
        if ((subData.data || []).length === 0) setMessage('Tiada langganan aktif buat masa ini.');
      } else {
        setMessage(subData.errorMessage || 'Gagal memuatkan.');
      }
      if (ptsData?.status === 'success') {
        setPoints(ptsData.data);
      }
    } catch (err) {
      setMessage(err?.response?.data?.errorMessage || 'Gagal memuatkan data.');
    } finally {
      setLoading(false);
    }
  }, [session, legacyEmail, legacyToken]);

  useEffect(() => {
    if (!isPending && (session || isLegacy)) load();
  }, [isPending, session, isLegacy, load]);

  const action = async (id, type) => {
    setLoading(true);
    try {
      let data;
      if (session) {
        const res = await api.post(`/api/v1/subscriptions/${id}/${type}`, {});
        data = res.data;
      } else {
        const res = await fetch(`${API}/api/v1/subscriptions/${id}/${type}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: legacyToken })
        });
        data = await res.json();
      }
      if (data.status === 'success') {
        setMessage(type === 'skip' ? 'Bulan seterusnya dilangkau.' : 'Langganan dibatalkan.');
        load();
      } else {
        setMessage(data.errorMessage || 'Ralat');
      }
    } catch (err) {
      setMessage(err?.response?.data?.errorMessage || 'Ralat tindakan.');
    } finally {
      setLoading(false);
    }
  };

  const header = (
    <div className="text-center mb-10">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-mono font-bold uppercase tracking-wider mb-2">
        <Sparkles size={12} />
        PELAN JIMAT LANGGANAN KILANG
      </div>
      <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Portal Pelan Langganan Anda</h1>
      <p className="text-slate-600 text-xs sm:text-sm">
        {session
          ? `Log masuk sebagai ${session.user.email} — urus penghantaran bulanan & ganjaran points anda.`
          : 'Urus penghantaran bulanan & ganjaran points anda.'}
      </p>
    </div>
  );

  if (isPending) {
    return (
      <div className="bg-[#faf9f6] min-h-screen py-16 flex items-center justify-center">
        <RefreshCw size={24} className="animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!session && !isLegacy) {
    return (
      <div className="bg-[#faf9f6] text-slate-900 min-h-screen py-12 md:py-16 font-sans">
        <SEO title="Pelan Langganan & Akaun - DIN'O EMPIRE" description="Urus langganan pek kilang dan baki points ganjaran anda." />
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          {header}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-2xl text-center">
            <LogIn size={32} className="text-emerald-500 mx-auto mb-4" />
            <h2 className="text-lg font-black mb-2">Log masuk untuk mengurus langganan</h2>
            <p className="text-slate-600 text-sm mb-6">
              Langganan dan points ganjaran anda dipautkan automatik kepada e-mel akaun Google anda.
            </p>
            <Link
              to="/log-masuk?redirect=/langganan"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase font-mono tracking-wider px-8 py-3.5 rounded-xl transition shadow-[0_0_15px_rgba(16,185,129,0.35)]"
            >
              <LogIn size={16} /> Log Masuk
            </Link>
            <p className="text-xs text-slate-400 mt-6">
              Belum ada langganan? <Link to="/bina-box" className="text-emerald-500 font-bold hover:underline">Bina box pertama anda</Link>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#faf9f6] text-slate-900 min-h-screen py-12 md:py-16 font-sans">
      <SEO title="Pelan Langganan & Akaun - DIN'O EMPIRE" description="Urus langganan pek kilang dan baki points ganjaran anda." />
      <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
        {header}

        {isLegacy && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs mb-6 font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>Mod lama (e-mel + token). Log masuk untuk akses penuh akaun anda.</span>
            <Link to="/log-masuk?redirect=/langganan" className="font-bold underline whitespace-nowrap">Log masuk sekarang</Link>
          </div>
        )}

        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500 hover:text-slate-800 transition"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Muat semula
          </button>
        </div>

        {message && (
          <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs mb-6 font-mono">
            {message}
          </div>
        )}

        {points && (
          <div className="bg-white border border-emerald-500/30 rounded-2xl p-6 mb-8 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Star className="text-amber-400" size={32} />
                <div>
                  <div className="text-xs font-mono uppercase text-emerald-500 font-bold">Baki Points Ganjaran</div>
                  <div className="text-3xl font-black text-slate-900 font-mono">{points.baki || 0}</div>
                </div>
              </div>
              <div className="text-left sm:text-right text-xs text-slate-600 font-mono space-y-0.5">
                <div>Diperoleh: {points.jumlahDiperoleh || 0}</div>
                <div>Digunakan: {points.jumlahDigunakan || 0}</div>
                <div className="text-emerald-500 font-bold mt-1">1 point = Nilai diskaun RM 1.00</div>
              </div>
            </div>
            {points.log && points.log.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className="text-xs text-emerald-500 hover:underline font-mono font-bold"
                >
                  {showHistory ? 'Sembunyikan Sejarah' : 'Lihat Sejarah Transaksi Points'}
                </button>
                {showHistory && (
                  <div className="mt-3">
                    <PointsHistory logs={points.log} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {subs.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-slate-900 uppercase font-mono tracking-wider flex items-center gap-2">
              <Package className="text-emerald-500" size={20} />
              Senarai Langganan Aktif
            </h2>
            {subs.map(s => (
              <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{s.items?.[0]?.urun?.ad || 'Produk Langganan'}</h3>
                  <div className="text-xs text-slate-600 font-mono mt-1 space-y-0.5">
                    <div>Penghantaran Seterusnya: <strong className="text-emerald-500">{s.tarikhSeterusnya ? new Date(s.tarikhSeterusnya).toLocaleDateString('ms-MY') : '-'}</strong></div>
                    <div>Status: <span className="text-slate-900 font-bold">{s.status || 'AKTIF'}</span>{s.skipSeterusnya ? ' (bulan hadapan dilangkau)' : ''}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => action(s.id, 'skip')}
                    disabled={loading}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs text-slate-900 font-mono font-bold flex items-center gap-1.5 transition"
                  >
                    <SkipForward size={14} /> Langkau Bulan Ini
                  </button>
                  <button
                    onClick={() => action(s.id, 'cancel')}
                    disabled={loading}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs text-rose-500 font-mono font-bold flex items-center gap-1.5 transition"
                  >
                    <XCircle size={14} /> Batalkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MySubscriptionsPage;