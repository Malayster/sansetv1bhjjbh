import { useState, useEffect, useRef } from 'react';
import { Images, Upload, Trash2, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import api from '../../lib/axios';
import { GUIDE_CHAPTERS } from '../../data/guideChapters';

/**
 * Tab "Imej Manual" — tambah, tukar, atau padam imej untuk setiap bab
 * Ensiklopedia Pentadbir (ElderlyUserGuideModal).
 *
 * - Imej diupload ke R2 melalui POST /api/v1/admin/upload (folder=guide).
 * - Pemetaan bab -> URL disimpan dalam kunci CMS `guide_images`.
 * - Bab tanpa imej sendiri memakai ilustrasi SVG lalai (fallback).
 */
export function GuideImagesTab() {
    const [images, setImages] = useState({});      // { babId: url }
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [message, setMessage] = useState(null);  // { type: 'ok'|'error', text }
    const fileInputs = useRef({});

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = await api.get('/api/v1/admin/cms');
                const data = res?.data?.data ?? res?.data ?? {};
                if (alive) setImages(data?.guide_images && typeof data.guide_images === 'object' ? data.guide_images : {});
            } catch {
                if (alive) setMessage({ type: 'error', text: 'Gagal memuatkan senarai imej. Cuba segarkan halaman.' });
            } finally {
                if (alive) setIsLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    const simpanMapping = async (baru) => {
        setIsSaving(true);
        try {
            await api.put('/api/v1/admin/cms', { guide_images: baru });
            setImages(baru);
            setMessage({ type: 'ok', text: 'Berjaya disimpan! Imej terus muncul dalam Ensiklopedia Pentadbir.' });
        } catch {
            setMessage({ type: 'error', text: 'Gagal menyimpan. Semak sambungan internet dan cuba lagi.' });
        } finally {
            setIsSaving(false);
        }
    };

    const tukarImej = async (babId, file) => {
        if (!file) return;
        setMessage(null);
        setBusyId(babId);
        try {
            const form = new FormData();
            form.append('file', file);
            form.append('folder', 'guide');
            const res = await api.post('/api/v1/admin/upload', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const url = res?.data?.url;
            if (!url) throw new Error('tiada url');
            await simpanMapping({ ...images, [babId]: url });
        } catch (e) {
            const msg = e?.response?.data?.errorMessage || 'Upload gagal. Guna fail imej (PNG, JPG, WebP atau SVG) saiz bawah 5 MB.';
            setMessage({ type: 'error', text: msg });
        } finally {
            setBusyId(null);
            if (fileInputs.current[babId]) fileInputs.current[babId].value = '';
        }
    };

    const padamImej = async (babId) => {
        if (!images[babId]) return;
        setMessage(null);
        setBusyId(babId);
        const baru = { ...images };
        delete baru[babId];
        await simpanMapping(baru);
        setBusyId(null);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-24 text-slate-400 gap-3">
                <Loader2 size={28} className="animate-spin text-amber-400" />
                <span className="font-bold">Memuatkan senarai imej manual...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Pengepala */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                    <h2 className="text-xl font-black text-white flex items-center gap-2">
                        <Images size={24} className="text-amber-400" />
                        Imej Manual Pentadbir
                    </h2>
                    <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                        Letak gambar sendiri untuk setiap bab dalam Ensiklopedia Pentadbir.
                        Bab tanpa gambar sendiri akan guna ilustrasi lalai. Imej besar dan jelas lebih membantu.
                    </p>
                </div>
                {isSaving && (
                    <span className="flex items-center gap-2 text-amber-400 text-sm font-bold">
                        <Loader2 size={16} className="animate-spin" /> Menyimpan...
                    </span>
                )}
            </div>

            {/* Mesej status */}
            {message && (
                <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold border ${
                    message.type === 'ok'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`} role="status">
                    {message.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                    {message.text}
                </div>
            )}

            {/* Grid 17 bab */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {GUIDE_CHAPTERS.map((ch) => {
                    const custom = images[ch.id];
                    return (
                        <div key={ch.id} className="bg-slate-900/60 border border-slate-700/60 rounded-2xl overflow-hidden flex flex-col">
                            {/* Previews */}
                            <div className="bg-slate-950/60 p-3">
                                <img
                                    src={custom || ch.fallback}
                                    alt={`Ilustrasi Bab ${ch.num}: ${ch.title}`}
                                    loading="lazy"
                                    className="w-full aspect-[900/560] object-contain rounded-lg bg-white"
                                />
                            </div>
                            {/* Maklumat & tindakan */}
                            <div className="p-4 flex-1 flex flex-col gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded">
                                            BAB {ch.num}
                                        </span>
                                        {custom ? (
                                            <span className="text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                                IMEJ SENDIRI
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-bold bg-slate-700/60 text-slate-300 px-1.5 py-0.5 rounded">
                                                ILUSTRASI LALAI
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-sm font-black text-white mt-1.5">{ch.title}</h3>
                                </div>
                                <div className="mt-auto flex items-center gap-2">
                                    <input
                                        ref={(el) => { fileInputs.current[ch.id] = el; }}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                        className="hidden"
                                        onChange={(e) => tukarImej(ch.id, e.target.files?.[0])}
                                    />
                                    <button
                                        type="button"
                                        disabled={busyId === ch.id || isSaving}
                                        onClick={() => fileInputs.current[ch.id]?.click()}
                                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-black transition cursor-pointer"
                                    >
                                        {busyId === ch.id
                                            ? <Loader2 size={15} className="animate-spin" />
                                            : <Upload size={15} />}
                                        {custom ? 'Tukar Imej' : 'Upload Imej'}
                                    </button>
                                    {custom && (
                                        <button
                                            type="button"
                                            disabled={busyId === ch.id || isSaving}
                                            onClick={() => padamImej(ch.id)}
                                            title="Padam imej sendiri (kembali ke ilustrasi lalai)"
                                            className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 text-red-400 border border-red-500/30 transition cursor-pointer"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
