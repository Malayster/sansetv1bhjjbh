import { createAuth } from '../auth.js';

async function getSessionUser(c) {
    try {
        const session = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers });
        return session?.user || null;
    } catch (e) {
        console.error('[customerAuth] getSession gagal:', e.message);
        return null;
    }
}

export async function requireCustomer(c, next) {
    const user = await getSessionUser(c);
    if (!user) {
        return c.json({ status: 'error', errorMessage: 'Sila log masuk dahulu.' }, 401);
    }
    c.set('customerUser', user);
    await next();
}

export async function attachCustomer(c, next) {
    c.set('customerUser', await getSessionUser(c));
    await next();
}