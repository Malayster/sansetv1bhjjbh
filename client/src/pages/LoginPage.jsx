import { useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import SEO from '../components/SEO';
import { authClient } from '../lib/authClient';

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

export function LoginPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { data: session, isPending } = authClient.useSession();

    const rawRedirect = searchParams.get('redirect') || '/langganan';
    const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/langganan';
    const hasError = searchParams.get('error') === '1';

    useEffect(() => {
        if (session) navigate(redirect, { replace: true });
    }, [session, redirect, navigate]);

    const login = () => {
        authClient.signIn.social({
            provider: 'google',
            callbackURL: window.location.origin + redirect,
            errorCallbackURL: window.location.origin + '/log-masuk?error=1',
        });
    };

    return (
        <div className="bg-[#faf9f6] text-slate-900 min-h-screen py-16 font-sans flex items-center justify-center px-4">
            <SEO title="Log Masuk Akaun - DIN'O EMPIRE" description="Log masuk ke akaun DIN'O EMPIRE anda dengan Google." />
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-8 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-mono font-bold uppercase tracking-wider mb-4">
                        <Sparkles size={12} />
                        Akaun DIN'O EMPIRE
                    </div>
                    <h1 className="text-2xl font-black tracking-tight mb-2">Log Masuk Akaun</h1>
                    <p className="text-slate-600 text-sm mb-8">
                        Urus langganan, points ganjaran dan pesanan anda dengan satu akaun.
                    </p>

                    {hasError && (
                        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-mono">
                            Log masuk gagal. Sila cuba lagi.
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={login}
                        disabled={isPending}
                        className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 font-bold px-6 py-3.5 rounded-xl transition cursor-pointer disabled:opacity-60"
                    >
                        <GoogleIcon />
                        Log masuk dengan Google
                    </button>

                    <p className="text-[11px] text-slate-400 mt-6">
                        Dengan log masuk, anda bersetuju dengan{' '}
                        <Link to="/terma-syarat" className="underline hover:text-slate-600">Terma &amp; Syarat</Link> dan{' '}
                        <Link to="/privasi" className="underline hover:text-slate-600">Dasar Privasi</Link> kami.
                    </p>
                </div>
                <Link to="/kedai" className="flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-mono mt-6">
                    <ArrowLeft size={14} /> Kembali ke kedai
                </Link>
            </div>
        </div>
    );
}

export default LoginPage;