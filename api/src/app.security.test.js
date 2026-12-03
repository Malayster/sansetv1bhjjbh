import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { Hono } from 'hono';
import { sign } from 'hono/jwt';
import worker from './app.js';
import { adminAuth, resetAccessKeyCache } from './middlewares/adminAuth.js';

const TEAM = 'example-team.cloudflareaccess.com';
const AUD = 'test-audience-tag';
const CERTS_URL = `https://${TEAM}/cdn-cgi/access/certs`;

const baseEnv = {
    CORS_ORIGIN: 'https://shop.example,https://admin.example',
    DB: {},
};

const call = (path, init = {}, env = baseEnv) =>
    worker.fetch(new Request(`https://api.example${path}`, init), env, {});

async function rsaKey(kid) {
    const pair = await crypto.subtle.generateKey(
        { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true,
        ['sign', 'verify'],
    );
    const privateJwk = { ...(await crypto.subtle.exportKey('jwk', pair.privateKey)), kid, alg: 'RS256' };
    const publicJwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid, alg: 'RS256' };
    return { privateJwk, publicJwk };
}

describe('CORS', () => {
    it('echoes an allowlisted origin', async () => {
        const res = await call('/api/v1/health', { headers: { Origin: 'https://admin.example' } });
        expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://admin.example');
    });

    it('does not reflect an unknown origin', async () => {
        const res = await call('/api/v1/health', { headers: { Origin: 'https://evil.example' } });
        expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    });
});

describe('security headers', () => {
    it('sets HSTS, nosniff and frame protection, and allows cross-origin script loading', async () => {
        const res = await call('/api/v1/health');
        expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=');
        expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
        expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
        expect(res.headers.get('Cross-Origin-Resource-Policy')).toBe('cross-origin');
    });
});

describe('checkout validation', () => {
    const post = (body) => call('/api/v1/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
    });

    it('rejects a body that does not match the checkout schema', async () => {
        const res = await post(JSON.stringify({ items: [], guestInfo: { name: 'A' } }));
        expect(res.status).toBe(400);
        const json = await res.json();
        expect(json.status).toBe('failure');
        expect(json.errors.map((e) => e.path)).toContain('items');
    });

    it('rejects malformed JSON with 400 instead of a server error', async () => {
        const res = await post('{not json');
        expect(res.status).toBe(400);
    });
});

describe('removed endpoints', () => {
    it('no longer serves /api/v1/debug-db', async () => {
        expect((await call('/api/v1/debug-db')).status).toBe(404);
    });

    it('no longer has a password login', async () => {
        const res = await call('/api/v1/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@e-market.com', password: 'admin12345' }),
        });
        expect([401, 404, 503]).toContain(res.status);
        expect(await res.text()).not.toContain('token');
    });
});

describe('admin routes behind Cloudflare Access', () => {
    it('fail closed when Access is not configured', async () => {
        expect((await call('/api/v1/admin/orders')).status).toBe(503);
    });

    it('reject requests without an Access assertion', async () => {
        const env = { ...baseEnv, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };
        expect((await call('/api/v1/admin/orders', {}, env)).status).toBe(401);
    });
});

describe('adminAuth (Access JWT verification)', () => {
    let good;
    let rogue;
    const app = new Hono();
    app.use('*', adminAuth);
    app.get('/whoami', (c) => c.json(c.get('adminUser')));

    const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };
    const request = (token) =>
        app.request('/whoami', { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} }, env);
    const claims = (overrides = {}) => ({
        iss: `https://${TEAM}`,
        aud: [AUD],
        email: 'admin@example.com',
        sub: 'user-123',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 300,
        ...overrides,
    });

    beforeAll(async () => {
        good = await rsaKey('kid-good');
        rogue = await rsaKey('kid-good'); // same kid, different key
    });

    beforeEach(() => {
        resetAccessKeyCache();
        vi.stubGlobal('fetch', vi.fn(async (url) => {
            expect(String(url)).toBe(CERTS_URL);
            return new Response(JSON.stringify({ keys: [good.publicJwk] }), {
                headers: { 'Content-Type': 'application/json' },
            });
        }));
    });

    afterEach(() => vi.unstubAllGlobals());

    it('accepts a valid assertion and exposes the user', async () => {
        const res = await request(await sign(claims(), good.privateJwk, 'RS256'));
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ email: 'admin@example.com', sub: 'user-123' });
    });

    it('rejects a token signed by another key', async () => {
        expect((await request(await sign(claims(), rogue.privateJwk, 'RS256'))).status).toBe(401);
    });

    it('rejects the wrong audience', async () => {
        expect((await request(await sign(claims({ aud: ['other-app'] }), good.privateJwk, 'RS256'))).status).toBe(401);
    });

    it('rejects the wrong issuer', async () => {
        const token = await sign(claims({ iss: 'https://evil.cloudflareaccess.com' }), good.privateJwk, 'RS256');
        expect((await request(token)).status).toBe(401);
    });

    it('rejects an expired token', async () => {
        const token = await sign(claims({ exp: Math.floor(Date.now() / 1000) - 10 }), good.privateJwk, 'RS256');
        expect((await request(token)).status).toBe(401);
    });

    it('rejects HS256 tokens (no symmetric algorithms)', async () => {
        const token = await sign(claims(), 'shared-secret', 'HS256');
        expect((await request(token)).status).toBe(401);
    });

    it('caches the Access certs between requests', async () => {
        const token = await sign(claims(), good.privateJwk, 'RS256');
        await request(token);
        await request(token);
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});

describe('rate limiting (Workers Rate Limiting binding)', () => {
    const limiter = (allow) => {
        const calls = [];
        return { calls, limit: async ({ key }) => { calls.push(key); return { success: allow }; } };
    };

    it('returns 429 with Retry-After when the general budget is exhausted', async () => {
        const API_RATE_LIMITER = limiter(false);
        const res = await call('/api/v1/health', { headers: { 'CF-Connecting-IP': '203.0.113.7' } },
            { ...baseEnv, API_RATE_LIMITER });
        expect(res.status).toBe(429);
        expect(res.headers.get('Retry-After')).toBe('60');
        expect(API_RATE_LIMITER.calls).toEqual(['api:203.0.113.7']);
    });

    it('applies the stricter budget to order, payment and return flows only', async () => {
        const API_RATE_LIMITER = limiter(true);
        const SENSITIVE_RATE_LIMITER = limiter(false);
        const env = { ...baseEnv, API_RATE_LIMITER, SENSITIVE_RATE_LIMITER };
        expect((await call('/api/v1/orders/123', {}, env)).status).toBe(429);
        expect((await call('/api/v1/health', {}, env)).status).toBe(200);
        expect(SENSITIVE_RATE_LIMITER.calls).toEqual(['sensitive:unknown']);
    });
});

describe('points endpoints locked down', () => {
    const post = (path, body) => call(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    it('rejects unauthenticated POST /points/earn (was: unlimited points fraud)', async () => {
        const res = await post('/api/v1/points/earn', { eposta: 'victim@example.com', jumlah: 999999 });
        expect([401, 503]).toContain(res.status);
    });

    it('rejects unauthenticated POST /points/redeem', async () => {
        const res = await post('/api/v1/points/redeem', { eposta: 'victim@example.com', jumlah: 500 });
        expect([401, 503]).toContain(res.status);
    });

    it('rejects unauthenticated customer balance lookup (was: open email lookup)', async () => {
        const res = await call('/api/v1/points/balance?eposta=a@b.com');
        expect(res.status).toBe(401);
    });
});

describe('admin role allowlist', () => {
    it('no longer grants superadmin to emails merely containing "admin"', async () => {
        const { getUserRole } = await import('./middlewares/rolePermission.js');
        const env = { SUPERADMIN_EMAILS: 'owner@example.com' };
        expect(getUserRole('xadminx@example.com', env)).toBeNull();
        expect(getUserRole('admin@dinoempire.my', env)).toBeNull();
        expect(getUserRole('owner@example.com', env)).toBe('superadmin');
        expect(getUserRole('staff@example.com', { ...env, STAFF_EMAILS: 'staff@example.com' })).toBe('staff');
    });

    it('rejects an Access-authenticated email outside the allowlist', async () => {
        const { adminAuth, resetAccessKeyCache } = await import('./middlewares/adminAuth.js');
        const app = new Hono();
        app.use('*', adminAuth);
        app.get('/whoami', (c) => c.json(c.get('adminUser')));
        const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, SUPERADMIN_EMAILS: 'owner@example.com' };
        const pair = await rsaKey('kid-allowlist');
        resetAccessKeyCache();
        vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ keys: [pair.publicJwk] }))));
        try {
            const token = await sign({
                iss: `https://${TEAM}`, aud: [AUD], email: 'intruder@example.com', sub: 'user-x',
                exp: Math.floor(Date.now() / 1000) + 300,
            }, pair.privateJwk, 'RS256');
            const res = await app.request('/whoami', { headers: { 'Cf-Access-Jwt-Assertion': token } }, env);
            expect(res.status).toBe(403);
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it('rejects requests without a session when Better Auth is configured', async () => {
        const env = { ...baseEnv, BETTER_AUTH_SECRET: 'test-secret', SUPERADMIN_EMAILS: 'owner@example.com' };
        expect((await call('/api/v1/admin/orders', {}, env)).status).toBe(401);
    });
});

describe('integration keys endpoints locked', () => {
    it('GET /admin/integrations requires admin session', async () => {
        const res = await call('/api/v1/admin/integrations');
        expect([401, 503]).toContain(res.status);
    });

    it('PUT /admin/integrations/toyyibpay requires admin session', async () => {
        const res = await call('/api/v1/admin/integrations/toyyibpay', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userSecretKey: 'abc' })
        });
        expect([401, 503]).toContain(res.status);
    });
});

describe('customer dashboard endpoints locked', () => {
    it('GET /orders/me requires customer session', async () => {
        expect((await call('/api/v1/orders/me')).status).toBe(401);
    });

    it('GET /account/overview requires customer session', async () => {
        expect((await call('/api/v1/account/overview')).status).toBe(401);
    });

    it('GET /account/referral requires customer session', async () => {
        expect((await call('/api/v1/account/referral')).status).toBe(401);
    });

    it('POST /account/referral/claim requires session and valid code', async () => {
        const res = await call('/api/v1/account/referral/claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kod: 'ABC123' })
        });
        expect(res.status).toBe(401);
    });

    it('GET /wishlist requires customer session', async () => {
        expect((await call('/api/v1/wishlist')).status).toBe(401);
    });
});

describe('admin dev bypass removed', () => {
    it('NODE_ENV=development no longer bypasses admin authentication', async () => {
        const res = await call('/api/v1/admin/orders', {}, { ...baseEnv, NODE_ENV: 'development' });
        expect([401, 503]).toContain(res.status);
    });

    it('auth is bypassed only with the explicit DEV_AUTH_BYPASS flag', async () => {
        const app = new Hono();
        app.use('*', adminAuth);
        app.get('/whoami', (c) => c.json(c.get('adminUser')));
        const env = { ...baseEnv, DEV_AUTH_BYPASS: 'local-dev-only' };
        const res = await app.request('/whoami', {}, env);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ email: 'admin@dinoempire.my', sub: 'local-dev-admin' });
    });
});
