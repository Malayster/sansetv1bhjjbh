import React from 'react';
import { Settings, Hammer, AlertTriangle } from 'lucide-react';

export function MaintenancePage() {
    return (
        <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="absolute top-10 left-10 transform -rotate-12">
                    <Hammer size={120} className="text-emerald-600" />
                </div>
                <div className="absolute bottom-10 right-10 transform rotate-12">
                    <Settings size={120} className="text-emerald-600" />
                </div>
            </div>

            <div className="z-10 max-w-2xl w-full bg-slate-100 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-slate-200 shadow-2xl">
                <div className="w-24 h-24 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-primary-500/20 animate-pulse">
                    <Settings size={48} className="text-emerald-600 animate-spin-slow" />
                </div>

                <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                    MOD <span className="text-primary-600">PENYELENGGARAAN</span>
                </h1>

                <p className="text-lg md:text-xl text-gray-300 mb-8 leading-relaxed">
                    Kami sedang menjalankan kerja-kerja penyelenggaraan berjadual bagi menaik taraf sistem untuk memberi perkhidmatan yang lebih pantas dan berkualiti.
                    Kami akan kembali beroperasi sebentar sahaja lagi.
                </p>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-center justify-center gap-3 text-yellow-500">
                    <AlertTriangle size={20} />
                    <span className="font-bold text-sm">Anggaran Masa: 15-30 Minit</span>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col items-center gap-4">
                    <p className="text-sm text-gray-400">Untuk sebarang pertanyaan kecemasan atau bantuan:</p>
                    <a
                        href="mailto:support@dinoempire.my"
                        className="text-primary-600 font-bold hover:text-slate-900 transition-colors text-lg"
                    >
                        support@dinoempire.my
                    </a>
                </div>
            </div>

            <div className="absolute bottom-8 text-xs text-gray-600 font-medium">
                &copy; {new Date().getFullYear()} DIN'O EMPIRE. Hak Cipta Terpelihara.
            </div>
        </div>
    );
}
