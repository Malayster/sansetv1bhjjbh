import { useEffect, useState } from 'react';
import { ZoomIn, X } from 'lucide-react';

/**
 * Imej ilustrasi untuk setiap bab Ensiklopedia Pentadbir.
 * Klik imej untuk zum skrin penuh (mesra warga emas).
 */
export function GuideImage({ src, alt }) {
    const [zoom, setZoom] = useState(false);

    useEffect(() => {
        if (!zoom) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setZoom(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [zoom]);

    if (!src) return null;

    return (
        <>
            <button
                type="button"
                onClick={() => setZoom(true)}
                title="Klik untuk besarkan gambar"
                className="relative block w-full rounded-2xl overflow-hidden border-2 border-slate-700 hover:border-amber-500/60 transition group cursor-zoom-in bg-white"
            >
                <img src={src} alt={alt} loading="lazy" className="w-full h-auto" />
                <span className="absolute bottom-2 right-2 flex items-center gap-1 bg-slate-900/85 text-slate-300 text-[11px] font-bold px-2.5 py-1.5 rounded-lg group-hover:text-amber-400 transition">
                    <ZoomIn size={14} />
                    Klik untuk besarkan
                </span>
            </button>

            {zoom && (
                <div
                    role="dialog"
                    aria-label={alt}
                    onClick={() => setZoom(false)}
                    className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-150"
                >
                    <button
                        type="button"
                        onClick={() => setZoom(false)}
                        className="absolute top-4 right-4 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition"
                        title="Tutup (atau tekan ESC)"
                    >
                        <X size={22} />
                    </button>
                    <img
                        src={src}
                        alt={alt}
                        className="max-w-full max-h-full rounded-xl shadow-2xl bg-white"
                    />
                </div>
            )}
        </>
    );
}
