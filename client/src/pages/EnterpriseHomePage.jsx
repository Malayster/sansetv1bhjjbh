import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ShoppingBag,
    Truck,
    ShieldCheck,
    CheckCircle2,
    Star,
    Sparkles,
    ChevronDown,
    ArrowRight,
    Lock,
    ExternalLink,
    Box,
    Clock,
    PhoneCall,
    PackageCheck,
    ThumbsUp,
    Flame
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ParallaxProductCard } from '../components/enterprise/ParallaxProductCard';
import { TikTokVideoShowcase } from '../components/enterprise/TikTokVideoShowcase';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import api from '../lib/axios';

export function EnterpriseHomePage() {
    const navigate = useNavigate();
    const { cartItems, setIsSidebarOpen, addToCart } = useCart();
    const { showToast } = useToast();
    const { cms, settings } = useSettings();

    const [products, setProducts] = useState([]);
    const [activeTab, setActiveTab] = useState('pek-kilang');
    const [selectedQty, setSelectedQty] = useState(1);
    const [activeDropdown, setActiveDropdown] = useState(false);

    const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

    // CMS v2: homepage_v2 (baru) dengan fallback homepage_config (lama)
    const v2 = cms?.homepage_v2 || {};
    const config = { ...cms?.homepage_config, ...v2 };
    // Konten kategori bergambar (gaya Kasihku) — CMS boleh atur, fallback produk sebenar
    const kategoriV2 = v2.kategori || null;
    const heroHeadline = config.heroHeadline || "Kualiti kilang tanpa kompromi.";
    const heroSubtitle = config.heroSubtitle || "Nikmati pelbagai barangan terpilih gred eksklusif diproses bersih mengikut piawaian ketat Halal terus dari kilang pengeluaran kami. Dapatkan penjimatan sehingga 35% tanpa melalui orang tengah, dihantar terus ke depan pintu rumah anda.";
    const heroBadge = config.heroBadge || "PRODUK SEGAR HARIAN: TERUS DARI KILANG KUALA KETIL";
    const ctaPrimary = config.ctaPrimaryText || "Beli Pek Kilang (RM 28.00)";
    const discountText = config.discountText || "Jimat 35%";

    useEffect(() => {
        api.get('/api/v1/products')
            .then(res => {
                const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
                if (Array.isArray(list)) setProducts(list);
            })
            .catch(() => {});
    }, []);

    // Parallax ringan hero di PC — tulis CSS var, GPU transform sahaja
    useEffect(() => {
        if (window.matchMedia('(max-width: 1023px)').matches) return;
        let raf = null;
        const onScroll = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                document.documentElement.style.setProperty('--scroll-parallax', String(window.scrollY));
                raf = null;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
    }, []);

    // Flagship products from database
    const pekKilang = products.find(p => p.slug === 'pek-kilang-dino-special') || {
        id: '9c2410a7-f275-46d6-b4d7-0c44a54cedbd',
        ad: "Pek Kilang DIN'O Special",
        fiyat: 35.00,
        indirimliFiyat: 28.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 200,
        slug: 'pek-kilang-dino-special'
    };

    const featured3DProduct = products.find(p => p.id === config.featuredProductId) || pekKilang;

    const pekKeluarga = products.find(p => p.slug === 'pek-keluarga-dino-empire') || {
        id: '4b75c9da-6e1d-47a1-aca8-9021d21f0f33',
        ad: "Pek Keluarga DIN'O EMPIRE",
        fiyat: 65.00,
        indirimliFiyat: 50.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 150,
        slug: 'pek-keluarga-dino-empire'
    };

    const tshirt = products.find(p => p.slug === 't-shirt-rasmi-dino-empire') || {
        id: 'a0e2c0ee-e9e4-486a-b1aa-c9f5d8b7b809',
        ad: "T-Shirt Rasmi DIN'O EMPIRE",
        fiyat: 45.00,
        indirimliFiyat: 39.00,
        resimUrl: 'https://dino-empire.pages.dev/dino-logo.jpg',
        stokAdedi: 100,
        slug: 't-shirt-rasmi-dino-empire'
    };

    const handleTabAddToCart = (prod, qty = 1) => {
        addToCart({
            id: prod.id,
            ad: prod.ad,
            fiyat: prod.indirimliFiyat || prod.fiyat,
            resimUrl: prod.resimUrl,
            secilenRenk: 'Standard',
            quantity: qty
        });
        showToast(`"${prod.ad}" (${qty} unit) berjaya ditambah ke troli!`, 'success');
        setIsSidebarOpen(true);
    };

    const activeTheme = settings?.parsedTheme || null;
    const homeStyle = {
        backgroundColor: activeTheme?.bg || 'var(--dino-bg, #090f1a)',
        color: activeTheme?.text || 'var(--dino-text, #f8fafc)',
        backgroundImage: 'var(--dino-pattern-image, none)',
        backgroundSize: 'var(--dino-pattern-size, auto)'
    };

    return (
        <div
            className="min-h-screen font-sans overflow-x-hidden transition-colors duration-300 relative"
            style={homeStyle}
        >
            <SEO
                title="DIN'O EMPIRE | Barangan Premium Terus Dari Kilang Kuala Ketil"
                description="Beli pek makanan & barangan eksklusif berkualiti tinggi terus dari barisan pengeluaran Kilang Kuala Ketil. Jimat harga tanpa orang tengah, 100% Halal, pos pantas seluruh Malaysia."
                canonical="https://dinoempire.my/"
            />


            {/* ── 2. HERO GAYA KASIHU — latar cerah, teks tengah besar, gambar produk bawah ── */}
            <section className="v5kk-hero">
                <div className="v5kk-hero__copy">
                    <div className="v5kk-kicker v5kk-rise">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>{heroBadge}</span>
                    </div>

                    <h1 className="v5kk-hero__title v5kk-rise v5kk-d1">
                        {heroHeadline.split(' ').map((w, i) =>
                            i === heroHeadline.split(' ').length - 1
                                ? <span key={i} className="v5kk-script">{w}</span>
                                : `${w} `
                        )}
                    </h1>

                    <p className="v5kk-hero__sub v5kk-rise v5kk-d2">{heroSubtitle}</p>

                    <div className="v5kk-btns v5kk-rise v5kk-d3">
                        <button
                            onClick={() => handleTabAddToCart(featured3DProduct, 1)}
                            className="v5kk-btn v5kk-btn--primary cursor-pointer"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            <span>{ctaPrimary || `Beli ${featured3DProduct.ad}`}</span>
                        </button>
                        <button
                            onClick={() => navigate('/kedai')}
                            className="v5kk-btn v5kk-btn--ghost cursor-pointer"
                        >
                            <span>Lihat Semua Produk</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => navigate('/tentang')}
                            className="v5kk-btn v5kk-btn--ghost cursor-pointer"
                        >
                            <span>Lawatan 3D: Dari kilang ke meja</span>
                        </button>
                    </div>
                </div>

                {/* Gambar produk besar — melimpah sedikit, animasi settle + drift kekal */}
                <div className="v5kk-hero__photo">
                    <img
                        src={v2.heroImage || featured3DProduct.resimUrl}
                        alt={featured3DProduct.ad}
                        loading="eager"
                    />
                    {/* Kad item terapung atas gambar (gaya Kasihku) */}
                    <div className="v5kk-floatcard">
                        <div className="v5kk-floatcard__img">
                            <img src={featured3DProduct.resimUrl} alt="" loading="lazy" />
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                            <span className="text-[9px] font-mono font-black uppercase tracking-widest text-amber-600 block">{discountText} • Pilihan Pembeli</span>
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{featured3DProduct.ad}</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-lg font-black text-emerald-600 font-mono">RM {Number(featured3DProduct.indirimliFiyat || featured3DProduct.fiyat || 0).toFixed(2)}</span>
                                <span className="text-xs text-slate-400 line-through font-mono">RM {Number(featured3DProduct.fiyat || 0).toFixed(2)}</span>
                            </div>
                        </div>
                        <button
                            onClick={() => handleTabAddToCart(featured3DProduct, 1)}
                            className="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition active:scale-95 shrink-0 cursor-pointer"
                            title="Tambah ke troli"
                        >
                            <ShoppingBag className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </section>

            {/* ── 2.5 GALERI GAMBAR KACA (produk sebenar dari CDN) ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-6 mb-4">
                <div className="hero-gallery">
                    {[featured3DProduct, pekKilang, pekKeluarga, tshirt].filter(Boolean).map((p, i) => (
                        <figure key={i} className="glass-photo aspect-[4/3] cursor-pointer group" onClick={() => handleTabAddToCart(p, 1)} title={`Tambah ${p.ad} ke troli`}>
                            <img src={p.resimUrl} alt={p.ad} loading="lazy" />
                            <figcaption className="absolute bottom-0 left-0 right-0 z-10 p-3 flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white truncate">{p.ad}</span>
                                <span className="text-xs font-black text-amber-400 font-mono shrink-0">RM {Number(p.indirimliFiyat || p.fiyat || 0).toFixed(2)}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            {/* ── 3. TICKER 52px (klon .v5-ticker Kasihku) ── */}
            <section className="kk2-ticker">
                <div className="kk2-ticker__track">
                    {[0, 1, 2, 3].map((copy) => (
                        <div key={copy} aria-hidden={copy > 0} className="kk2-ticker__seg">
                            {(v2.marquee || ['Sentiasa Bersamamu', 'Sentiasa Jadi', '100% Halal Jakim', 'Terus Dari Kilang', 'Pos 24-48 Jam', 'Sejak 2020']).map((t, i) => (
                                <span key={i} className="kk2-ticker__item">{t} <span className="kk2-ticker__dot">●</span></span>
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            {/* ── 4. KEPERCAYAAN KAMI (klon .v5-belief — latar aksen + ayat berputar) ── */}
            <section className="kk2-belief">
                <div className="kk2-in">
                    <span className="kk2-lbl">Kepercayaan Kami</span>
                    <h2 className="kk2-belief__title">Sentiasa Jadi</h2>
                    <div className="kk2-rot">
                        <span>dengan Mudah.</span>
                        <span>dengan Segar.</span>
                        <span>dengan Halal.</span>
                        <span>dengan Cepat.</span>
                        <span>& Sentiasa Juara.</span>
                    </div>
                    <p className="kk2-belief__lede">
                        {v2.beliefText || "Tiada siapa lahir sebagai pakar. Kami buang teka-teki pembelian berkualiti — anda ambil pujian sahaja."}
                    </p>
                </div>
            </section>

            {/* ── 5. HEROES GRID (klon .v5-heroes — 3 kad besar fanned) ── */}
            <section className="kk2-sec kk2-sec--white">
                <div className="kk2-in">
                    <p className="kk2-lbl">Pilihan Utama</p>
                    <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 mt-2 mb-8 text-center">Cari Kegemaran Anda</h2>

                    <div className="kk2-heroes__grid kk2-fan">
                        {(() => {
                            const kats = kategoriV2 || [
                                { nama: 'Pek Kilang', badge: 'Terus Kilang', title: 'Jimat', script: 'Jadi.', line: 'Harga pengeluar tanpa orang tengah — jimat sehingga 35% setiap belian.', img: pekKilang.resimUrl, slug: '/kedai?filter=featured' },
                                { nama: 'Pek Keluarga', badge: 'Saiz Besar', title: 'Bersama', script: 'Jadi.', line: 'Saiz besar seisi keluarga — kongsi lebih, jimat lebih.', img: pekKeluarga.resimUrl, slug: '/kedai' },
                                { nama: 'Merch Rasmi', badge: 'Edisi Kilang', title: 'Gaya', script: 'Jadi.', line: "T-Shirt cotton sulaman kemas — identiti sebenar DIN'O.", img: tshirt.resimUrl, slug: '/kedai' }
                            ];
                            return kats.map((k, i) => (
                                <a key={i} href={k.slug} onClick={(e) => { e.preventDefault(); navigate(k.slug); }} className="kk2-hcard kk2-reveal">
                                    <img src={k.img} alt={k.nama} loading="lazy" />
                                    <span className="kk2-hcard__body">
                                        <span className="kk2-hcard__badge">{k.badge}</span>
                                        <span className="kk2-hcard__title">{k.title} <span className="kk2-script">{k.script}</span></span>
                                        <span className="kk2-hcard__line">{k.line}</span>
                                        <span className="kk2-hcard__more">Terokai <ArrowRight size={14} /></span>
                                    </span>
                                </a>
                            ));
                        })()}
                    </div>
                </div>
            </section>

            {/* ── 4. BENTO GRID NILAI PRODUK (KENAPA PILIH DIRECT KILANG) ── */}
            <section className="py-14 sm:py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block mb-2">
                        KELEBIHAN BELIAN DIRECT KILANG
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                        Jimat lebih banyak. Rasa lebih puas.
                    </h2>
                    <p className="mt-4 text-base text-slate-600">
                        Kami memotong rantai orang tengah agar anda menikmati produk segar gred premium pada harga pengeluar yang sebenar.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Card 1: 35% Savings */}
                    <div className="md:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-[#e2e8f0] hover:border-emerald-500/40 transition duration-300 relative overflow-hidden group text-left">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest font-bold">
                                Penjimatan Harga Borong
                            </span>
                        </div>

                        <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 font-mono tracking-tight mb-3">
                            Jimat 35%
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                            Harga Terus Dari Pengeluar di Kuala Ketil
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-6">
                            Tanpa caj sewa rak pasar raya, tanpa komisen ejen bertingkat. Setiap ringgit yang anda bayar pergi terus kepada kualiti bahan dan pembungkusan terbaik.
                        </p>

                        <div className="p-4 rounded-2xl glass-subtle flex items-center justify-between text-xs font-mono">
                            <span className="text-slate-500">Harga Rak Pasaran Luar: RM 35 - RM 42</span>
                            <span className="text-emerald-400 font-bold">Harga Terus Kilang: RM 28.00 Sahaja</span>
                        </div>
                    </div>

                    {/* Card 2: Fresh Daily */}
                    <div className="md:col-span-5 p-6 sm:p-8 rounded-3xl bg-white border border-[#e2e8f0] hover:border-emerald-500/40 transition duration-300 relative overflow-hidden group text-left">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                                <Clock className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">
                                Kesegaran Terjamin
                            </span>
                        </div>

                        <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-cyan-600 font-mono tracking-tight mb-3">
                            Segar
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                            Diproses Setiap Hari
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Bukan stok lama yang tersimpan berbulan di gudang pengedar. Barangan anda dibungkus segar sebaik pesanan disahkan.
                        </p>
                    </div>

                    {/* Card 3: Fast Packing */}
                    <div className="md:col-span-5 p-6 sm:p-8 rounded-3xl bg-white border border-[#e2e8f0] hover:border-emerald-500/40 transition duration-300 relative overflow-hidden group text-left">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                                <PackageCheck className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-mono text-slate-600 uppercase tracking-widest font-bold">
                                Bungkusan Rapi
                            </span>
                        </div>

                        <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 font-mono tracking-tight mb-3">
                            24 Jam
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                            Pengeposan Pantas Kurier
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Bungkusan selamat menggunakan kotak tebal dan lapisan pelindung rapi. Nombor penjejakan EasyParcel dihantar terus ke SMS/Emel anda.
                        </p>
                    </div>

                    {/* Card 4: Halal & Family Favorite */}
                    <div className="md:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-[#e2e8f0] hover:border-emerald-500/40 transition duration-300 relative overflow-hidden group text-left">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                                <ThumbsUp className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">
                                Kegemaran Seisi Rumah
                            </span>
                        </div>

                        <div className="text-4xl sm:text-5xl lg:text-6xl font-black text-amber-600 font-mono tracking-tight mb-3">
                            100% Halal
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                            Pilihan No. 1 Suri Rumah & Peniaga
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-6">
                            Sesuai dijadikan sajian harian sekeluarga, bekalan asrama, jamuan kenduri, ataupun dijual semula oleh pengusaha katering tempatan.
                        </p>

                        <div className="flex items-center gap-4 text-xs font-mono text-slate-600">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <span>Pek Mudah Simpan</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <span>Tahan Lama & Bersih</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 5. TEMPAT KHAS VIDEO EMBED TIKTOK ── */}
            <TikTokVideoShowcase products={products} />

            {/* ── 5.5 UNTUK MASA YANG BERHARGA (gaya resipi Kasihku) + 3D TOUR ── */}
            <section className="relative z-10 py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block mb-2">Untuk Masa Yang Berharga</span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">Apa anda masak hari ini?</h2>
                    <p className="mt-3 text-base text-slate-600">Setiap momen berbaloi dengan bahan gred kilang. Pilih momen anda.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(v2.momen || [
                        { tajuk: 'Makan Keluarga', contoh: 'Rendang Tok · Ayam Goreng Berempah', img: pekKeluarga.resimUrl, slug: '/kedai' },
                        { tajuk: 'Hari Raya & Perayaan', contoh: 'Kek Kukus · Tart Nenas', img: pekKilang.resimUrl, slug: '/bina-box' },
                        { tajuk: 'Resipi Pantas', contoh: 'Puding Roti · Jelly Cawan', img: tshirt.resimUrl, slug: '/langganan' }
                    ]).map((m, i) => (
                        <div key={i} className="glass-photo aspect-[4/3] cursor-pointer group" onClick={() => navigate(m.slug)}>
                            <img src={m.img} alt={m.tajuk} loading="lazy" />
                            <figcaption className="absolute inset-x-0 bottom-0 z-10 p-5 text-left">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-white/60 block">Pilih Momen</span>
                                <h3 className="text-lg font-black text-white">{m.tajuk}</h3>
                                <span className="text-[11px] text-white/70 block truncate">{m.contoh}</span>
                                <span className="mt-2 inline-flex items-center gap-1 text-xs font-black text-emerald-400 group-hover:text-amber-400 transition">
                                    Lihat Resepi & Produk <ArrowRight size={12} className="group-hover:translate-x-1 transition" />
                                </span>
                            </figcaption>
                        </div>
                    ))}
                </div>

                {/* 3D TOUR — panel kilang berimej (gaya "Take the 3D tour") */}
                <div className="mt-10 glass-photo min-h-[260px] sm:min-h-[340px] flex items-end cursor-pointer group" onClick={() => navigate('/tentang')}>
                    <img src={featured3DProduct.resimUrl} alt="Kilang DIN'O EMPIRE" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="relative z-10 p-6 sm:p-10 w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">Jelajah 360°</span>
                            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Lawatan 3D: Dari kilang ke meja anda</h3>
                            <p className="text-xs sm:text-sm text-white/70 mt-1">Lihat bagaimana barangan anda diproses, dibungkus dan dihantar.</p>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black text-xs font-black tracking-wide group-hover:bg-amber-400 transition cursor-pointer">
                            Mula Lawatan <ArrowRight size={14} />
                        </span>
                    </div>
                </div>
            </section>

            {/* ── 6. MODULAR PRODUCT SWITCHER ("PILIH MENGIKUT KEPERLUAN ANDA") ── */}
            <section className="py-14 sm:py-24 border-t border-white/10 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block mb-2">
                            KOLEKSI UTAMA KILANG KUALA KETIL
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                            Pilih pek yang tepat untuk anda.
                        </h2>
                        <p className="mt-4 text-base text-slate-600">
                            Sama ada untuk hidangan peribadi, sekeluarga, atau pakej borong berniaga — kami ada tawaran terbaik untuk anda.
                        </p>
                    </div>

                    {/* Product Tabs — scroll horizontal di telefon */}
                    <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-3 mb-10 overflow-x-auto pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <button
                            onClick={() => setActiveTab('pek-kilang')}
                            className={`px-5 sm:px-6 py-3 rounded-2xl text-xs font-mono uppercase font-bold tracking-wider transition duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                                activeTab === 'pek-kilang'
                                    ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                                    : 'bg-white hover:bg-slate-50 text-slate-600 border border-[#e2e8f0]'
                            }`}
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>1. Pek Kilang Special (RM28)</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('pek-keluarga')}
                            className={`px-5 sm:px-6 py-3 rounded-2xl text-xs font-mono uppercase font-bold tracking-wider transition duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                                activeTab === 'pek-keluarga'
                                    ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                                    : 'bg-white hover:bg-slate-50 text-slate-600 border border-[#e2e8f0]'
                            }`}
                        >
                            <Box className="w-4 h-4" />
                            <span>2. Pek Jimat Keluarga (RM50)</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('merch')}
                            className={`px-5 sm:px-6 py-3 rounded-2xl text-xs font-mono uppercase font-bold tracking-wider transition duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                                activeTab === 'merch'
                                    ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                                    : 'bg-white hover:bg-slate-50 text-slate-600 border border-[#e2e8f0]'
                            }`}
                        >
                            <Flame className="w-4 h-4" />
                            <span>3. T-Shirt Rasmi Merch (RM39)</span>
                        </button>
                    </div>

                    {/* Tab Card Body */}
                    <div className="max-w-4xl mx-auto rounded-3xl glass-panel-strong p-5 sm:p-8 lg:p-10 relative overflow-hidden">
                        {/* Tab 1: Pek Kilang Special */}
                        {activeTab === 'pek-kilang' && (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-fade-in">
                                <div className="md:col-span-5 h-64 sm:h-72 rounded-2xl glass-subtle p-4 flex items-center justify-center">
                                    <img src={pekKilang.resimUrl} alt={pekKilang.ad} className="max-h-full object-contain drop-shadow-[0_10px_20px_rgba(16,185,129,0.3)]" />
                                </div>
                                <div className="md:col-span-7 space-y-4">
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/30">
                                        PILIHAN NO. 1 TERLARIS
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pekKilang.ad}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        Pek eksklusif direct terus dari Kilang Kuala Ketil. Produk terjamin berkualiti tinggi, diproses bersih dan berstatus Halal rasmi.
                                    </p>
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-3xl font-black text-emerald-400 font-mono">RM {pekKilang.indirimliFiyat.toFixed(2)}</span>
                                        <span className="text-sm text-slate-400 line-through font-mono">RM {pekKilang.fiyat.toFixed(2)}</span>
                                    </div>
                                    <div className="pt-2 flex items-center gap-4">
                                        <button
                                            onClick={() => handleTabAddToCart(pekKilang, 1)}
                                            className="px-6 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer"
                                        >
                                            <ShoppingBag className="w-4 h-4 fill-black" />
                                            <span>Beli Pek Ini Sekarang</span>
                                        </button>
                                        <button
                                            onClick={() => navigate(`/produk/${pekKilang.slug}`)}
                                            className="text-xs font-mono text-slate-500 hover:text-emerald-600 underline"
                                        >
                                            Butiran Penuh Produk
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab 2: Pek Keluarga Jimat */}
                        {activeTab === 'pek-keluarga' && (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-fade-in">
                                <div className="md:col-span-5 h-64 sm:h-72 rounded-2xl glass-subtle p-4 flex items-center justify-center">
                                    <img src={pekKeluarga.resimUrl} alt={pekKeluarga.ad} className="max-h-full object-contain drop-shadow-[0_10px_20px_rgba(16,185,129,0.3)]" />
                                </div>
                                <div className="md:col-span-7 space-y-4">
                                    <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-mono font-bold border border-cyan-500/30">
                                        SAIZ BESAR SEISI KELUARGA
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pekKeluarga.ad}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        Pek jimat bersaiz besar dua kali ganda sesuai untuk seisi keluarga. Jimat sehingga RM15 berbanding belian runcit biasa.
                                    </p>
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-3xl font-black text-cyan-400 font-mono">RM {pekKeluarga.indirimliFiyat.toFixed(2)}</span>
                                        <span className="text-sm text-slate-400 line-through font-mono">RM {pekKeluarga.fiyat.toFixed(2)}</span>
                                    </div>
                                    <div className="pt-2 flex items-center gap-4">
                                        <button
                                            onClick={() => handleTabAddToCart(pekKeluarga, 1)}
                                            className="px-6 py-3.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] cursor-pointer"
                                        >
                                            <ShoppingBag className="w-4 h-4 fill-black" />
                                            <span>Beli Pek Keluarga Ini</span>
                                        </button>
                                        <button
                                            onClick={() => navigate(`/produk/${pekKeluarga.slug}`)}
                                            className="text-xs font-mono text-slate-500 hover:text-emerald-600 underline"
                                        >
                                            Butiran Penuh Produk
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab 3: T-Shirt Rasmi Merch */}
                        {activeTab === 'merch' && (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-fade-in">
                                <div className="md:col-span-5 h-64 sm:h-72 rounded-2xl glass-subtle p-4 flex items-center justify-center">
                                    <img src={tshirt.resimUrl} alt={tshirt.ad} className="max-h-full object-contain drop-shadow-[0_10px_20px_rgba(16,185,129,0.3)]" />
                                </div>
                                <div className="md:col-span-7 space-y-4">
                                    <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-mono font-bold border border-amber-500/30">
                                        EDISI RASMI DIN'O EMPIRE
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{tshirt.ad}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        T-Shirt kain 100% cotton berkualiti tinggi dengan sulaman kemas logo DIN'O EMPIRE. Selesa dipakai harian dan tahan lasak.
                                    </p>
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-3xl font-black text-amber-400 font-mono">RM {tshirt.indirimliFiyat.toFixed(2)}</span>
                                        <span className="text-sm text-slate-400 line-through font-mono">RM {tshirt.fiyat.toFixed(2)}</span>
                                    </div>
                                    <div className="pt-2 flex items-center gap-4">
                                        <button
                                            onClick={() => handleTabAddToCart(tshirt, 1)}
                                            className="px-6 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.4)] cursor-pointer"
                                        >
                                            <ShoppingBag className="w-4 h-4 fill-black" />
                                            <span>Tempah T-Shirt Ini</span>
                                        </button>
                                        <button
                                            onClick={() => navigate(`/produk/${tshirt.slug}`)}
                                            className="text-xs font-mono text-slate-500 hover:text-emerald-600 underline"
                                        >
                                            Pilih Saiz (S - 3XL)
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* ── 7. FOOTER BAR KHAS ── */}
            <footer className="py-12 border-t border-[#e2e8f0] bg-white text-slate-500 text-xs font-sans relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
                        <span className="text-white font-bold tracking-wider">DIN'O EMPIRE ENTERPRISE</span>
                        <span className="hidden sm:inline text-white/30">•</span>
                        <span>Kilang Kuala Ketil, Kedah Darul Aman</span>
                        <span className="hidden sm:inline text-white/30">•</span>
                        <span>Hak Cipta Terpelihara &copy; 2026</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <Link to="/kedai" className="hover:text-white transition">Kedai</Link>
                        <Link to="/jejak-pesanan" className="hover:text-white transition">Jejak Pesanan</Link>
                        <Link to="/hubungi" className="hover:text-white transition">Hubungi</Link>
                        {/* Direct link button to admin */}
                        <a
                            href="https://admin.dinoempire.my"
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 flex items-center gap-1.5 transition text-xs font-semibold"
                        >
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span>Pentadbir</span>
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
