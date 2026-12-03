import React from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send, Sparkles } from 'lucide-react';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';

export function ContactPage() {
    const { settings } = useSettings();
    const siteTitle = settings.siteAdi || "DIN'O EMPIRE";
    const email = settings.iletisimEmail || 'dinoempire.my@gmail.com';
    const phone = settings.telefon || '016-6911020';
    const address = settings.adres || 'Kawasan Perusahaan Kuala Ketil, 09300 Kuala Ketil, Kedah, Malaysia';
    const rawNum = settings.whatsappNumarasi || '60132359647';
    const cleanNum = rawNum.replace(/[^0-9]/g, '') || '60132359647';
    const waText = encodeURIComponent(`Salam ${siteTitle}, saya ingin bertanyakan mengenai pesanan atau barangan kilang.`);

    return (
        <div className="bg-[#faf9f6] text-slate-900 min-h-screen py-12 md:py-16 font-sans">
            <SEO
                title={`Hubungi Kilang - ${siteTitle}`}
                description={`Hubungi pasukan khidmat pelanggan ${siteTitle} di Kuala Ketil, Kedah. Telefon, e-mel dan WhatsApp sedia membantu anda.`}
                keywords={`${siteTitle.toLowerCase()} hubungi, telefon, whatsapp, kuala ketil, kedah`}
            />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider mb-3">
                        <Sparkles size={13} />
                        FASILITI KILANG KUALA KETIL
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mb-3 tracking-tight">
                        Hubungi Khidmat Pelanggan Kami
                    </h1>
                    <div className="w-20 h-1 bg-emerald-500 mx-auto rounded-full mb-4" />
                    <p className="text-slate-600 max-w-xl mx-auto text-sm leading-relaxed">
                        Kami sedia membantu sebarang pertanyaan pesanan, tempahan pukal atau maklumat produk kilang.
                    </p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Contact Info Cards */}
                    <div className="space-y-4 lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-start gap-4 hover:border-emerald-500/40 transition-all">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/20">
                                <Phone size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Talian Telefon</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Isnin - Sabtu (9:00 Pagi - 6:00 Petang)</p>
                                <a href={`tel:${phone.replace(/[^0-9]/g, '')}`} className="text-emerald-400 font-bold text-sm mt-1 inline-block hover:underline font-mono">
                                    {phone}
                                </a>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-start gap-4 hover:border-emerald-500/40 transition-all">
                            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center shrink-0 border border-emerald-500/20">
                                <MessageCircle size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Sokongan WhatsApp</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Balasan pantas & bantuan pesanan</p>
                                <a
                                    href={`https://wa.me/${cleanNum}?text=${waText}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-400 font-bold text-sm mt-1 inline-block hover:underline font-mono"
                                >
                                    WhatsApp Khidmat Pelanggan &rarr;
                                </a>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-start gap-4 hover:border-emerald-500/40 transition-all">
                            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center shrink-0 border border-blue-500/20">
                                <Mail size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">E-mel Rasmi</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Pertanyaan borong & sokongan</p>
                                <a href={`mailto:${email}`} className="text-blue-400 font-bold text-sm mt-1 inline-block hover:underline break-all font-mono">
                                    {email}
                                </a>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-start gap-4 hover:border-emerald-500/40 transition-all">
                            <div className="w-12 h-12 bg-primary-500/10 text-primary-400 rounded-xl flex items-center justify-center shrink-0 border border-primary-500/20">
                                <MapPin size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Fasiliti Kilang & Pengeluaran</h3>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                    {address}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Quick Inquiry Form */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 lg:col-span-2">
                        <h2 className="text-xl font-black text-slate-900 mb-2">Hantarkan Pertanyaan Anda</h2>
                        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                            Isi borang di bawah dan mesej akan dihantar terus ke talian WhatsApp khidmat pelanggan rasmi kami untuk tindakan pantas.
                        </p>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const fd = new FormData(e.target);
                                const name = fd.get('name');
                                const phone = fd.get('phone');
                                const email = fd.get('email');
                                const msg = fd.get('message');
                                const text = encodeURIComponent(`Salam ${siteTitle}, nama saya ${name}.\nTelefon: ${phone}\nE-mel: ${email}\nPertanyaan: ${msg}`);
                                window.open(`https://wa.me/${cleanNum}?text=${text}`, '_blank');
                            }}
                            className="space-y-4"
                        >
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase font-mono">Nama Penuh *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="cth: Ahmad Zulkifli"
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none text-sm transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase font-mono">Nombor Telefon / WhatsApp *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        placeholder="cth: 0123456789"
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none text-sm transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase font-mono">Alamat E-mel</label>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="alamat.emel@contoh.com"
                                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none text-sm transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase font-mono">Mesej / Pertanyaan *</label>
                                <textarea
                                    name="message"
                                    required
                                    rows="4"
                                    placeholder="Tuliskan pertanyaan anda atau nombor pesanan di sini..."
                                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none text-sm resize-none transition"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase font-mono tracking-wider rounded-xl transition duration-200 shadow-[0_0_20px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 text-sm cursor-pointer active:scale-98"
                            >
                                <Send size={16} />
                                <span>Hantar Terus ke WhatsApp Kilang</span>
                            </button>
                        </form>
                    </div>
                </div>

                {/* Lokasi & Peta — OpenStreetMap (Kuala Ketil, Kedah) */}
                <div className="mt-10">
                    <h2 className="text-xl font-black text-slate-900 mb-1">Lokasi Kami</h2>
                    <p className="text-xs text-slate-500 mb-4">Datang terus ke kilang kami di Kuala Ketil, Kedah.</p>
                    <div className="rounded-2xl overflow-hidden border border-slate-200">
                        <iframe
                            title="Peta lokasi DIN'O EMPIRE — Kuala Ketil, Kedah"
                            src="https://www.openstreetmap.org/export/embed.html?bbox=100.4700%2C5.6600%2C100.5300%2C5.7100&layer=mapnik&marker=5.6850%2C100.5000"
                            style={{ width: '100%', height: 380, border: 0 }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                        <p className="text-xs text-slate-500">
                            <MapPin size={12} className="inline mr-1 text-emerald-500" />
                            Kawasan Perusahaan Kuala Ketil, 09300 Kuala Ketil, Kedah
                        </p>
                        <a
                            href="https://www.google.com/maps/dir/?api=1&destination=5.6850%2C100.5000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition"
                        >
                            Dapatkan Arah (Google Maps) →
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ContactPage;
