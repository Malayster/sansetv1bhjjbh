import { createAuth, getAdminAllowlist } from '../auth.js';

/**
 * Pengesahan pentadbir. Dua kaedah diterima:
 *
 * 1. Sesi Better Auth (cookie) — login Google OAuth melalui /api/auth/*.
 *    Email mesti dalam allowlist SUPERADMIN_EMAILS / STAFF_EMAILS (padanan tepat).
 *    Secret: BETTER_AUTH_SECRET.
 *
 * 2. Cloudflare Access (fallback pilihan) — header `Cf-Access-Jwt-Assertion`,
 *    JWT RS256 disahkan terhadap JWKS pasukan. Secrets: ACCESS_TEAM_DOMAIN + ACCESS_AUD.
 *    Allowlist turut dikenakan jika diset.
 *
 * Jika kedua-duanya tidak dikonfigurasi, semua laluan admin ditolak (503).
 */

const certsCache = new Map();

export function resetAccessKeyCache() {
    certsCache.clear();
}

function accessConfig(env) {
    const rawDomain = env.ACCESS_TEAM_DOMAIN || env.TEAM_DOMAIN || '';
    const audience = env.ACCESS_AUD || env.POLICY_AUD || '';
    if (!rawDomain || !audience) return null;
    const domain = rawDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
    return { issuer: `https://${domain}`, audience };
}

const b64UrlDecode = (str) => {
    const padded = str + '='.repeat((4 - (str.length % 4)) % 4);
    const standard = padded.replace(/-/g, '+').replace(/_/g, '/');
    return atob(standard);
};

const b64UrlDecodeToBytes = (str) => {
    const decoded = b64UrlDecode(str);
    return Uint8Array.from(decoded, (c) => c.charCodeAt(0));
};

async function getAccessPublicKeys(issuer) {
    if (certsCache.has(issuer)) {
        return certsCache.get(issuer);
    }
    const res = await fetch(`${issuer}/cdn-cgi/access/certs`);
    if (!res.ok) throw new Error('Gagal memuat turun sijil Cloudflare Access.');
    const data = await res.json();
    const keys = data.keys || [];
    certsCache.set(issuer, keys);
    return keys;
}

async function verifyAccessJwt(token, access) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;

    try {
        const header = JSON.parse(b64UrlDecode(headerB64));
        if (header.alg !== 'RS256') return null;

        const keys = await getAccessPublicKeys(access.issuer);
        const jwk = (header.kid ? keys.find(k => k.kid === header.kid) : null) || keys[0];
        if (!jwk) return null;

        const cryptoKey = await crypto.subtle.importKey(
            'jwk',
            jwk,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['verify']
        );

        const sigBytes = b64UrlDecodeToBytes(sigB64);
        const dataBytes = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
        const isValid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, sigBytes, dataBytes);
        if (!isValid) return null;

        const payload = JSON.parse(b64UrlDecode(payloadB64));
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && now > payload.exp) return null;
        if (payload.iss && payload.iss !== access.issuer) return null;
        if (payload.aud) {
            const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
            if (!auds.includes(access.audience)) return null;
        }

        return { email: payload.email || payload.sub, sub: payload.sub };
    } catch (e) {
        console.error('[Access] Pengesahan JWT gagal:', e.message);
        return null;
    }
}

export const adminAuth = async (c, next) => {
    const env = c.env || {};

    // Bypass pembangunan tempatan — HANYA aktif apabila flag eksplisit diset.
    // NODE_ENV sengaja tidak digunakan: nilai lalai 'development' pernah membuat
    // persekitaran yang terlepas konfigurasi terbuka penuh tanpa kredensial.
    if (env.DEV_AUTH_BYPASS === 'local-dev-only') {
        c.set('adminUser', { email: 'admin@dinoempire.my', sub: 'local-dev-admin' });
        return next();
    }

    const access = accessConfig(env);
    const betterAuthEnabled = Boolean(env.BETTER_AUTH_SECRET);

    if (!access && !betterAuthEnabled) {
        return c.json({
            status: 'error',
            errorMessage: 'Pengesahan pentadbir belum dikonfigurasi. Sila tetapkan BETTER_AUTH_SECRET (atau ACCESS_TEAM_DOMAIN + ACCESS_AUD).'
        }, 503);
    }

    const allowlist = getAdminAllowlist(env);

    // 1) Sesi Better Auth (cookie login Google)
    if (betterAuthEnabled) {
        const session = await createAuth(env).api
            .getSession({ headers: c.req.raw.headers })
            .catch(() => null);
        const email = (session?.user?.email || '').toLowerCase();
        if (email) {
            if (!allowlist.includes(email)) {
                return c.json({ status: 'error', errorMessage: 'Akaun ini tiada kebenaran pentadbir.' }, 403);
            }
            c.set('adminUser', { email, sub: session.user.id, name: session.user.name, image: session.user.image });
            return next();
        }
    }

    // 2) Cloudflare Access (Cf-Access-Jwt-Assertion)
    const assertion = c.req.header('Cf-Access-Jwt-Assertion');
    if (assertion && access) {
        const user = await verifyAccessJwt(assertion, access);
        if (user) {
            const email = (user.email || '').toLowerCase();
            // Tanpa allowlist eksplisit, polisi Access sendiri menjadi senarai kebenaran.
            if (allowlist.length > 0 && !allowlist.includes(email)) {
                return c.json({ status: 'error', errorMessage: 'Akaun ini tiada kebenaran pentadbir.' }, 403);
            }
            c.set('adminUser', { email, sub: user.sub });
            return next();
        }
    }

    return c.json({ status: 'error', errorMessage: 'Sesi pentadbir tidak sah atau telah tamat tempoh. Sila log masuk semula.' }, 401);
};
