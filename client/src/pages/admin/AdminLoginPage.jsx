import { useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ShieldCheck, Store, AlertCircle } from 'lucide-react';
import SEO from '../../components/SEO';
import { authClient } from '../../lib/authClient';

function GoogleIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
    );
}

export function AdminLoginPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { data: session, isPending } = authClient.useSession();

    const target = window.location.hostname === 'admin.dinoempire.my' ? '/' : '/admin';
    const error = searchParams.get('error');
    const isForbidden = error === 'forbidden';

    useEffect(() => {
        if (session && !error) navigate(target, { replace: true });
    }, [session, error, navigate, target]);

    const login = () => {
        authClient.signIn.social({
            provider: 'google',
            callbackURL: window.location.origin + target,
            errorCallbackURL: window.location.origin + '/login?error=1',
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
            <SEO title="Log Masuk Pentadbir - DIN'O EMPIRE" description="Portal pentadbir DIN'O EMPIRE." />
            <div className="w-full max-w-md">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-4">
                        <ShieldCheck className="text-amber-400" size={28} />
                    </div>
                    <h1 className="text-2xl font-black text-white tracking-tight mb-2">Log Masuk Pentadbir</h1>
                    <p className="text-slate-400 text-sm mb-8">
                        Akses papan pemuka DIN'O EMPIRE. Hanya e-mel pentadbir berdaftar dibenarkan.
                    </p>

                    {error && (
                        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 text-left">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span>
                                {isForbidden
                                    ? 'Akaun Google ini tiada kebenaran pentadbir. Sila guna e-mel pentadbir berdaftar atau log keluar dan cuba akaun lain.'
                                    : 'Log masuk gagal. Sila cuba lagi.'}
                            </span>
                        </div>
                    )}

                    {isForbidden && session ? (
                        <button
                            type="button"
                            onClick={() => authClient.signOut().then(() => navigate('/login', { replace: true }))}
                            className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold px-6 py-3.5 rounded-xl transition cursor-pointer"
                        >
                            Log keluar ({session.user.email})
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={login}
                            disabled={isPending}
                            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-800 font-bold px-6 py-3.5 rounded-xl transition cursor-pointer disabled:opacity-60"
                        >
                            <GoogleIcon />
                            Log masuk dengan Google
                        </button>
                    )}
                </div>
                <Link to="/" className="flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 mt-6">
                    <Store size={14} /> Kembali ke Laman Kedai
                </Link>
            </div>
        </div>
    );
}

export default AdminLoginPage;