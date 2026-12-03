import { betterAuth } from 'better-auth';
import { Kysely } from 'kysely';
import { D1Dialect } from 'kysely-d1';

// Workers env is per-request; never share an auth instance across requests.
export function createAuth(env) {
    const baseURL = env.BETTER_AUTH_URL || env.API_URL || 'https://api.dinoempire.my';
    const trustedOrigins = (env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
    // Origin localhost hanya trusted di dev (BETTER_AUTH_URL localhost), bukan produksi.
    if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(baseURL)) {
        for (const devOrigin of ['http://localhost:8000', 'http://localhost:5173', 'http://localhost:3000']) {
            if (!trustedOrigins.includes(devOrigin)) trustedOrigins.push(devOrigin);
        }
    }

    return betterAuth({
        baseURL,
        secret: env.BETTER_AUTH_SECRET,
        database: {
            db: new Kysely({ dialect: new D1Dialect({ database: env.DB }) }),
            type: 'sqlite',
        },
        socialProviders: {
            google: {
                clientId: env.GOOGLE_CLIENT_ID,
                clientSecret: env.GOOGLE_CLIENT_SECRET,
                prompt: 'select_account',
            },
        },
        user: {
            additionalFields: {
                phone: { type: 'string', required: false, defaultValue: null, input: true },
                alamat: { type: 'string', required: false, defaultValue: null, input: true },
                rujukanKod: { type: 'string', required: false, defaultValue: null, input: false },
                dirujukOleh: { type: 'string', required: false, defaultValue: null, input: false },
            },
        },
        trustedOrigins,
        advanced: {
            ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
            ...(env.COOKIE_DOMAIN
                ? { crossSubDomainCookies: { enabled: true, domain: env.COOKIE_DOMAIN } }
                : {}),
        },
        session: {
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24,
        },
    });
}

export function getAdminAllowlist(env) {
    return [env.SUPERADMIN_EMAILS || '', env.STAFF_EMAILS || '']
        .join(',')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
}