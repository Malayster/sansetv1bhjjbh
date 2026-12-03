import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { X, ShieldAlert } from 'lucide-react';
import { authClient } from '../lib/authClient';

const isLocalhost = typeof window !== 'undefined'
    && ['localhost', '127.0.0.1'].includes(window.location.hostname);

function safeRedirect(r) {
    if (!r) return '/langganan';
    if (r.startsWith('/') && !r.startsWith('//')) return r;
    if (r.startsWith('https://admin.dinoempire.my') || (isLocalhost && r.startsWith('http://localhost:8000'))) return r;
    return '/langganan';
}

export function getMainLoginUrl(returnTo) {
    const target = returnTo || '/langganan';
    return '/?login=1&redirect=' + encodeURIComponent(target);
}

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

/**
 * Satu-satunya muka login: modal di atas frontend utama (dinoempire.my).
 * Dicetuskan dengan ?login=1&redirect=<laluan>; tiada halaman berdiri sendiri.
 */
export function LoginModal() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const open = params.get('login') === '1';
    const redirect = safeRedirect(params.get('redirect'));
    const error = params.get('error');
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (!open || error === 'forbidden' || isPending || !session) return;
        if (redirect.startsWith('http')) window.location.replace(redirect);
        else navigate(redirect, { replace: true });
    }, [open, session, isPending, redirect, navigate, error]);

    if (!open) return null;

    const close = () => navigate('/', { replace: true });

    const startLogin = () => {
        const callbackURL = window.location.origin + '/?login=1&redirect=' + encodeURIComponent(redirect);
        authClient.signIn.social({
            provider: 'google',
            callbackURL,
            errorCallbackURL: window.location.origin + '/?login=1&error=1',
        });
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={close}>
            <div
                className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-8 w-full max-w-md text-center relative"
                onClick={e => e.stopPropagation()}
                style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
            >
                <button onClick={close} className="absolute top-3 right-3 p-2 text-slate-400 hover:text-slate-700 cursor-pointer" aria-label="Tutup">
                    <X size={18} />
                </button>
                <h2 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">Log Masuk</h2>
                <p className="text-slate-500 text-sm mb-6">
                    Urus langganan, points &amp; pesanan anda dengan satu akaun Google.
                </p>

                {error === '1' && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-mono">
                        Log masuk gagal. Sila cuba lagi.
                    </div>
                )}
                {error === 'forbidden' && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-start gap-2 text-left">
                        <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                        <span>Akaun Google ini tiada kebenaran pentadbir. Tukar ke e-mel pentadbir berdaftar atau <button onClick={close} className="font-bold underline cursor-pointer">kembali</button>.</span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={startLogin}
                    disabled={isPending}
                    className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 font-bold px-6 py-3.5 rounded-xl transition cursor-pointer disabled:opacity-60"
                >
                    <GoogleIcon />
                    Log masuk dengan Google
                </button>

                <p className="text-[11px] text-slate-400 mt-6">
                    Dengan log masuk, anda bersetuju dengan Terma &amp; Syarat dan Dasar Privasi kami.
                </p>
            </div>
        </div>
    );
}

export default LoginModal;