import { useState, useEffect, useRef } from 'react';
import { Home, Save, Loader2, CheckCircle2, AlertTriangle, Image as ImageIcon, Upload, Trash2 } from 'lucide-react';
import api from '../../lib/axios';

/**
 * Tab "Homepage V2" — kawalan kandungan halaman utama gaya Tema.
 * Semua medan borang mudah (tiada JSON): admin isi terus, tekan Simpan.
 * Imej heroGrid & tentangKami diupload ke R2 terus dari sini.
 */
export function HomepageV2Tab() {
    const [form, setForm] = useState({
        heroHeadline: '', heroSubtitle: '', heroBadge: '', ctaPrimaryText: '',
        marqueeTeks: '', beliefText: '', aboutTeks: ''
    });
    // Grid hero: 3 slot imej (URL selepas upload ke R2)
    const [heroGrid, setHeroGrid] = useState([]);
    // Tentang kami: teks + imej (maks 3)
    const [aboutImej, setAboutImej] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingSlot, setUploadingSlot] = useState(null);  // 'grid-N' | 'about-N'
    const [msg, setMsg] = useState(null);
    const fileInputs = useRef({});

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = await api.get('/api/v1/admin/cms');
                const data = res?.data?.data ?? res?.data ?? {};
                const v2 = data?.homepage_v2 || {};
                if (alive) setForm({
                    heroHeadline: v2.heroHeadline || '',
                    heroSubtitle: v2.heroSubtitle || '',
                    heroBadge: v2.heroBadge || '',
                    ctaPrimaryText: v2.ctaPrimaryText || '',
                    marqueeTeks: Array.isArray(v2.marquee) ? v2.marquee.join(' | ') : '',
                    beliefText: v2.beliefText || '',
                    aboutTeks: v2.tentangKami?.teks || ''
                });
                if (alive) setHeroGrid(Array.isArray(v2.heroGrid) ? v2.heroGrid : []);
                if (alive) setAboutImej(Array.isArray(v2.tentangKami?.imej) ? v2.tentangKami.imej : []);
            } catch {
                if (alive) setMsg({ type: 'error', text: 'Gagal memuatkan kandungan. Muat semula halaman.' });
            } finally {
                if (alive) setIsLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

    // Upload satu imej ke R2 — kembali URL
    const uploadFile = async (file) => {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'homepage');
        const res = await api.post('/api/v1/admin/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (!res?.data?.url) throw new Error('Tiada URL dikembalikan');
        return res.data.url;
    };

    // Klik slot imej → pilih fail → upload → simpan URL pada slot
    const pilihImej = (slotIdx) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/png,image/jpeg,image/webp';
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            setUploadingSlot(slotIdx);
            setMsg(null);
            try {
                const url = await uploadFile(file);
                setHeroGrid(prev => {
                    const next = [...prev];
                    while (next.length < slotIdx) next.push({ img: '', alt: '' });
                    next[slotIdx] = { img: url, alt: 'Imej kilang', wide: next.length >= 3 };
                    return next;
                });
            } catch (e) {
                setMsg({ type: 'error', text: e?.response?.data?.errorMessage || 'Upload gagal. Cuba fail imej lain (bawah 5 MB).' });
            } finally {
                setUploadingSlot(null);
            }
        };
        input.click();
    };

    // Slot tentang kami (konten sama bentuk, simpan berasingan)
    const pilihImejTentang = (slotIdx) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/png,image/jpeg,image/webp';
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            setUploadingSlot('about-' + slotIdx);
            setMsg(null);
            try {
                const url = await uploadFile(file);
                setAboutImej(prev => {
                    const next = [...prev];
                    next[slotIdx] = url;
                    return next;
                });
            } catch (e) {
                setMsg({ type: 'error', text: e?.response?.data?.errorMessage || 'Upload gagal. Cuba fail imej lain (bawah 5 MB).' });
            } finally {
                setUploadingSlot(null);
            }
        };
        input.click();
    };

    const buangSlot = (slotIdx) => setHeroGrid(prev => prev.filter((_, i) => i !== slotIdx));
    const buangTentang = (slotIdx) => setAboutImej(prev => prev.filter((_, i) => i !== slotIdx));

    const simpan = async () => {
        setIsSaving(true);
        setMsg(null);
        try {
            const payload = {
                heroHeadline: form.heroHeadline.trim(),
                heroSubtitle: form.heroSubtitle.trim(),
                heroBadge: form.heroBadge.trim(),
                ctaPrimaryText: form.ctaPrimaryText.trim(),
                beliefText: form.beliefText.trim(),
                marquee: form.marqueeTeks.split('|').map(x => x.trim()).filter(Boolean),
                heroGrid: heroGrid.filter(g => g?.img),
                tentangKami: {
                    tajuk: 'Kilang kami, janji kami.',
                    teks: form.aboutTeks.trim(),
                    imej: aboutImej.filter(Boolean)
                }
            };
            await api.put('/api/v1/admin/cms', { homepage_v2: payload });
            setMsg({ type: 'ok', text: 'Berjaya disimpan! Muat semula laman utama untuk lihat perubahan.' });
        } catch (e) {
            setMsg({ type: 'error', text: e?.response?.data?.errorMessage || e.message || 'Gagal menyimpan.' });
        } finally {
            setIsSaving(false);
        }
    };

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
                        Kandungan Halaman Utama
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Isi teks dan pilih imej — semua akan terus muncul di laman web.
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

            {/* Teks Halaman Utama */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><ImageIcon size={16} /> Teks Laman Utama</h3>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Tajuk Besar</label>
                    <input value={form.heroHeadline} onChange={set('heroHeadline')} placeholder="Barangan kilang"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Tagline Kecil (atas tajuk)</label>
                    <input value={form.heroBadge} onChange={set('heroBadge')} placeholder="Produk segar harian · Terus dari kilang Kuala Ketil"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Penerangan Ringkas</label>
                    <textarea value={form.heroSubtitle} onChange={set('heroSubtitle')} rows={3}
                        placeholder="Tulis penerangan produk anda di sini..."
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm resize-none" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Teks Kepercayaan (belief)</label>
                    <textarea value={form.beliefText} onChange={set('beliefText')} rows={2}
                        placeholder="Tiada siapa lahir sebagai pakar..."
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm resize-none" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Ayat Tagline (atas sekali)</label>
                    <input value={form.marqueeTeks} onChange={set('marqueeTeks')} placeholder="Sentiasa Bersamamu | Sentiasa Jadi"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                    <p className="text-[11px] text-slate-500 mt-1">Pisahkan setiap ayat dengan tanda |</p>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Teks Butang Utama (CTA)</label>
                    <input value={form.ctaPrimaryText} onChange={set('ctaPrimaryText')} placeholder="Belanja Sekarang"
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm" />
                </div>
            </div>

            {/* Imej Hero & Laman Utama */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><Upload size={16} /> Imej Hero (utama) & Laman Utama</h3>
                <p className="text-xs text-slate-400 -mt-2">Kotak pertama = gambar HERO besar di atas. Kotak 2 & 3 = imej tambahan. Tekan untuk upload dari komputer.</p>
                <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => pilihImej(i)}
                            className="relative aspect-[4/3] rounded-xl border-2 border-dashed border-white/20 hover:border-amber-500/60 bg-white/5 overflow-hidden flex items-center justify-center transition group"
                        >
                            {i === 0 && <span className="absolute top-1.5 left-1.5 z-10 bg-amber-500 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded">HERO</span>}
                            {heroGrid[i]?.img ? (
                                <>
                                    <img src={heroGrid[i].img} alt="" className="absolute inset-0 w-full h-full object-cover" />
                                    <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold">Tukar Gambar</span>
                                </>
                            ) : (
                                <span className="text-slate-500 text-xs font-bold flex flex-col items-center gap-1.5">
                                    <Upload size={20} />
                                    Pilih Gambar {i + 1}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tentang Kami */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2"><ImageIcon size={16} /> Seksyen Tentang Kami</h3>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Cerita Syarikat</label>
                    <textarea value={form.aboutTeks} onChange={set('aboutTeks')} rows={3}
                        placeholder="Ceritakan tentang kilang anda..."
                        className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm resize-none" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Gambar (maksimum 3)</label>
                    <div className="grid grid-cols-3 gap-3">
                        {[0, 1, 2].map((i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => pilihImejTentang(i)}
                                className="relative aspect-[4/3] rounded-xl border-2 border-dashed border-white/20 hover:border-amber-500/60 bg-white/5 overflow-hidden flex items-center justify-center transition"
                            >
                                {aboutImej[i] ? (
                                    <img src={aboutImej[i]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                                ) : (
                                    <span className="text-slate-500 text-xs font-bold flex flex-col items-center gap-1.5">
                                        <Upload size={18} />
                                        Pilih Gambar
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <button
                type="button"
                disabled={isSaving}
                onClick={simpan}
                className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-xl font-black flex items-center gap-2 transition cursor-pointer"
            >
                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Simpan Kandungan
            </button>
        </div>
    );
}
