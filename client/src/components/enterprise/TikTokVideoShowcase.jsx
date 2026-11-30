import React, { useState, useEffect } from 'react';
import { ShoppingBag, ExternalLink, Sparkles } from 'lucide-react';
import api from '../../lib/axios';
import { parseYouTubeId } from '../../utils/youtubeParser';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

const YouTubeIcon = ({ className = "w-4 h-4" }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
);

/**
 * Seksyen video kilang — gaya kk2 (putih, kad ber-border, aksen emerald).
 */
export function TikTokVideoShowcase({ products }) {
    const [videos, setVideos] = useState([]);
    const { addToCart, setIsSidebarOpen } = useCart();
    const { showToast } = useToast();

    // Default curated YouTube / Kilang showcase videos
    const fallbackVideos = [
        {
            id: 'v_yt_1',
            youtubeUrl: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
            youtubeId: 'ScMzIvxBSi4',
            title: "DIN'O EMPIRE | Proses Pengeluaran & Pembungkusan Bersih Kilang",
            badge: 'Pilihan Kilang',
            caption: 'Kualiti terjamin terus dari kawasan perindustrian Kuala Ketil, Kedah.',
            author: "DIN'O EMPIRE Rasmi",
            productId: '556f4ca9-e45d-4c00-a0cb-dbe238054a50',
            productTitle: "Pek Tepung Berkualiti Kilang",
            productPrice: 2.00
        }
    ];

    useEffect(() => {
        api.get('/api/v1/cms')
            .then(res => {
                const list = res.data?.data?.youtube_videos || res.data?.data?.tiktok_videos || [];
                const active = list.filter(v => v.active !== false);
                if (active.length > 0) {
                    setVideos(active);
                } else {
                    setVideos(fallbackVideos);
                }
            })
            .catch(() => {
                setVideos(fallbackVideos);
            });
    }, []);

    const handleQuickAdd = (pId, pTitle, pPrice) => {
        const prod = products.find(p => p.id === pId);
        addToCart({
            id: pId,
            ad: pTitle,
            fiyat: pPrice,
            resimUrl: prod?.resimUrl || 'https://dino-empire.pages.dev/dino-logo.jpg',
            secilenRenk: 'Standard'
        });
        showToast(`"${pTitle}" dimasukkan ke beg belian!`, 'success');
        setIsSidebarOpen(true);
    };

    return (
        <section className="kk2-sec kk2-sec--cream">
            <div className="kk2-in">
                {/* Header */}
                <div className="kk2-head">
                    <div>
                        <span className="kk2-lbl" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <YouTubeIcon className="w-3.5 h-3.5" />
                            TONTON DI YOUTUBE &amp; MEDIA KILANG
                        </span>
                        <h2 className="kk2-h2">Tengok Sendiri Kualiti Pek Kilang Kami</h2>
                        <p className="kk2-lede">Tonton video ulasan rasmi, proses penyediaan bersih di kilang Kuala Ketil, dan tips hidangan seisi keluarga.</p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        <a
                            href="https://www.youtube.com"
                            target="_blank"
                            rel="noreferrer"
                            className="kk2-link"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                        >
                            <YouTubeIcon className="w-3.5 h-3.5" />
                            <span>Saluran YouTube Kilang</span>
                            <ExternalLink size={12} />
                        </a>
                        <a
                            href="https://www.tiktok.com/@lemunikualaketil"
                            target="_blank"
                            rel="noreferrer"
                            className="kk2-link"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                        >
                            <span>TikTok @lemunikualaketil</span>
                            <ExternalLink size={12} />
                        </a>
                    </div>
                </div>

                {/* Video Cards Grid */}
                <div className="kk2-moments">
                    {videos.map((vid, idx) => {
                        const ytId = parseYouTubeId(vid.youtubeUrl || vid.youtubeId || vid.videoId || vid.tiktokUrl || vid.videoInput) || 'ScMzIvxBSi4';
                        const embedUrl = `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1&playsinline=1`;
                        const watchUrl = `https://www.youtube.com/watch?v=${ytId}`;

                        return (
                            <div key={vid.id || idx} className="kk2-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                {/* Card Top Info Bar */}
                                <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--kk2-line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                    <span className="kk2-badge" style={{ gap: 5 }}>
                                        <Sparkles size={11} />
                                        {vid.badge || 'Pilihan Kilang'}
                                    </span>
                                    <a
                                        href={watchUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="kk2-link"
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '.75rem' }}
                                    >
                                        <span>Buka di YouTube</span>
                                        <ExternalLink size={12} />
                                    </a>
                                </div>

                                {/* Video Embed Frame */}
                                <div style={{ position: 'relative', aspectRatio: '16/9', width: '100%', background: 'var(--kk2-grey)' }}>
                                    <iframe
                                        src={embedUrl}
                                        title={vid.title || `Video Kilang ${idx + 1}`}
                                        style={{ width: '100%', height: '100%', border: 0 }}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        loading="lazy"
                                    ></iframe>
                                </div>

                                {/* Video Title & Description */}
                                <div style={{ padding: 16, flex: 1 }}>
                                    <h3 className="kk2-card__title" style={{ fontSize: '.9375rem' }}>
                                        {vid.title || vid.caption || "Proses Pengeluaran & Kawalan Kualiti DIN'O EMPIRE"}
                                    </h3>
                                    <p className="kk2-card__line" style={{ fontSize: '.8125rem' }}>
                                        {vid.caption || vid.author || "Terus dari Kilang Kuala Ketil. Penghantaran terus ke depan pintu anda."}
                                    </p>
                                </div>

                                {/* Tagged Product Bottom Card */}
                                <div style={{ padding: 16, borderTop: '1px solid var(--kk2-line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                                    <div style={{ minWidth: 0 }}>
                                        <span className="kk2-lbl" style={{ fontSize: '.625rem' }}>PRODUK KILANG PILIHAN</span>
                                        <div className="kk2-card__title" style={{ fontSize: '.8125rem', margin: 0 }}>
                                            {vid.productTitle || "Pek Kilang DIN'O"}
                                        </div>
                                        <div className="kk2-price">RM {(vid.productPrice || 2.00).toFixed(2)}</div>
                                    </div>

                                    <button
                                        onClick={() => handleQuickAdd(
                                            vid.productId || '556f4ca9-e45d-4c00-a0cb-dbe238054a50',
                                            vid.productTitle || "Pek Kilang DIN'O",
                                            vid.productPrice || 2.00
                                        )}
                                        className="kk2-btn kk2-btn--primary"
                                        style={{ minHeight: 40, fontSize: '.75rem', flexShrink: 0, padding: '0 16px' }}
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" />
                                        <span>Beli Terus</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default TikTokVideoShowcase;
export { TikTokVideoShowcase as YouTubeVideoShowcase };
