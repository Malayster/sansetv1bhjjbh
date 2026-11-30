import { useState, useEffect } from 'react';
import { Home, Save, Loader2, CheckCircle2, AlertTriangle, Image as ImageIcon, Type } from 'lucide-react';
import api from '../../lib/axios';

/**
 * Tab "Homepage V2" — kawalan penuh kandungan halaman utama gaya Kasihku:
 * hero parallax berimej, marquee tagline, ayat kepercayaan, 3 kategori
 * bergambar, momen & lawatan 3D. Semua tersimpan dalam kunci CMS `homepage_v2`.
 */
export function HomepageV2Tab() {
    const [form, setForm] = useState({
        heroImage: '', heroHeadline: '', heroSubtitle: '', heroBadge: '', ctaPrimaryText: '',
        marqueeTeks: '', beliefText: '', kategoriJSON: '', momenJSON: '',
        tourTitle: '', tourDesc: ''
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [msg, setMsg] = useState(null);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = await api.get('/api/v1/admin/cms');
                const data = res?.data?.data ?? res?.data ?? {};
                const v2 = data?.homepage_v2 || {};
                if (alive) setForm({
                    heroImage: v2.heroImage || '',
                    heroHeadline: v2.heroHeadline || '',
                    heroSubtitle: v2.heroSubtitle || '',
                    heroBadge: v2.heroBadge || '',
                    ctaPrimaryText: v2.ctaPrimaryText || '',
                    marqueeTeks: Array.isArray(v2.marquee) ? v2.marquee.join(' | ') : '',
                    beliefText: v2.beliefText || '',
                    kategoriJSON: v2.kategori ? JSON.stringify(v2.kategori, null, 2) : '',
                    momenJSON: v2.momen ? JSON.stringify(v2.momen, null, 2) : '',
                    tourTitle: v2.tourTitle || ''
                });
            } catch {
                if (alive) setMsg({ type: 'error', text: 'Gagal memuatkan kandungan. Muat semula halaman.' });
            } finally {
                if (alive) setIsLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    const simpan = async () => {
        setIsSaving(true);
        setMsg(null);
        try {
            const payload = {
                heroImage: form.heroImage.trim(),
                heroHeadline: form.heroHeadline.trim(),
                heroSubtitle: form.heroSubtitle.trim(),
                heroBadge: form.heroBadge.trim(),
                ctaPrimaryText: form.ctaPrimaryText.trim(),
                beliefText: form.beliefText.trim(),
                tourTitle: form.tourTitle.trim()
            };
            // Marquee: pecah ikut " | " — kosong = fallback
            payload.marquee = form.marqueeTeks.split('|').map(x => x.trim()).filter(Boolean);
            // Kategori & momen: JSON bebas (validasi)
            for (const [fld, key] of [['kategoriJSON', 'kategori'], ['momenJSON', 'momen']]) {
                const raw = form[fld].trim();
                if (raw) {
                    try { payload[key] = JSON.parse(raw); }
                    catch { throw new Error(`JSON "${key}" tidak sah — semak kurungan/koma.`); }
                }
            }
            await api.put('/api/v1/admin/cms', { homepage_v2: payload });
            setMsg({ type: 'ok', text: 'Berjaya disimpan! Muat semula laman utama untuk lihat perubahan.' });
        } catch (e) {
            setMsg({ type: 'error', text: e?.response?.data?.errorMessage || e.message || 'Gagal menyimpan.' });
        } finally {
            setIsSaving(false);
        }
    };

    const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24 text-slate-400 gap-3">
                <Loader2 size={28} className="animate-spin text-amber-400" />
                <span className="font-bold">Memuatkan kandungan halaman utama...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-3xl">
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                    <h2 className="text-xl font-black text-white flex items-center gap-2">
                        <Home size={24} className="text-amber-400" />
                        Kandungan Halaman Utama (V2)
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Kawal hero berimej, tagline bergerak, ayat kepercayaan, kategori & momen — tanpa edit kod.
                    </p>
                </div>
                {isSaving && <span className="flex items-center gap-2 text-amber-400 text-sm font-bold"><Loader2 size={16} className="animate-spin" /> Menyimpan...</span>}
            </div>

            {msg && (
                <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold border ${
                    msg.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`} role="status">
                    {msg.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                    {msg.text}
                </div>
            )}

            {/* Hero */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><ImageIcon size={16} /> Hero Parallax</h3>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">URL Gambar Hero (CDN/R2)</label>
                    <input value={form.heroImage} onChange={set('heroImage')} placeholder="https://cdn.dinoempire.my/... (kosong = gambar produk featured)"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm font-mono" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Headline</label>
                    <input value={form.heroHeadline} onChange={set('heroHeadline')} placeholder="Kualiti kilang tanpa kompromi."
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Sub-teks</label>
                    <textarea value={form.heroSubtitle} onChange={set('heroSubtitle')} rows={3}
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm resize-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">Badge</label>
                        <input value={form.heroBadge} onChange={set('heroBadge')}
                            className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">Teks Butang Utama</label>
                        <input value={form.ctaPrimaryText} onChange={set('ctaPrimaryText')}
                            className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                    </div>
                </div>
            </div>

            {/* Marquee + Kepercayaan */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><Type size={16} /> Tagline & Kepercayaan</h3>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Marquee (pisahkan dengan " | ")</label>
                    <input value={form.marqueeTeks} onChange={set('marqueeTeks')} placeholder="100% Halal Jakim | Terus Dari Kilang | Pos 24-48 Jam"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Ayat Kepercayaan</label>
                    <textarea value={form.beliefText} onChange={set('beliefText')} rows={2}
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm resize-none" />
                </div>
            </div>

            {/* Kategori & Momen (JSON) */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><ImageIcon size={16} /> Kategori & Momen (JSON lanjutan)</h3>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Kategori Bergambar (JSON array)</label>
                    <textarea value={form.kategoriJSON} onChange={set('kategoriJSON')} rows={5}
                        placeholder='[{"nama":"Pek Kilang","tagline":"Jimat Jadi.","desc":"...","img":"https://...","slug":"/kedai","aksen":"emerald"}]'
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-xs font-mono resize-y" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Momen (JSON array)</label>
                    <textarea value={form.momenJSON} onChange={set('momenJSON')} rows={4}
                        placeholder='[{"tajuk":"Hari Raya","contoh":"Kek Kukus","img":"https://...","slug":"/kedai"}]'
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-xs font-mono resize-y" />
                </div>
            </div>

            <button
                type="button"
                disabled={isSaving}
                onClick={simpan}
                className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-xl font-black flex items-center gap-2 transition cursor-pointer"
            >
                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Simpan Kandungan Homepage
            </button>
        </div>
    );
}
