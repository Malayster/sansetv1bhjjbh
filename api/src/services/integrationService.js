/**
 * Kunci integrasi (ToyyibPay / EasyParcel) diurus dari dashboard admin.
 *
 * Simpanan: lajur `sistem_ayarlari.kunci_integrasi` — JSON terenkripsi
 * AES-256-GCM; kunci derivasi PBKDF2 daripada BETTER_AUTH_SECRET + salt rawak
 * per-tulis. Kedahuluan: DB override > env fallback (initConfig).
 *
 * JANGAN sesekali memulangkan/melog nilai penuh — gunakan mask().
 */
import { config } from '../config.js';

const CACHE_TTL_MS = 60 * 1000;
let cache = { at: 0, data: null };

const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const unb64 = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

async function deriveKey(masterSecret, saltBytes) {
    const base = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(masterSecret), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: saltBytes, iterations: 150000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
}

export async function encryptConfig(obj, masterSecret) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(masterSecret, salt);
    const ct = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))
    );
    return JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) });
}

export async function decryptConfig(blob, masterSecret) {
    const p = JSON.parse(blob);
    const key = await deriveKey(masterSecret, unb64(p.salt));
    const pt = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: unb64(p.iv) }, key, unb64(p.ct)
    );
    return JSON.parse(new TextDecoder().decode(pt));
}

export function invalidateIntegrationCache() {
    cache = { at: 0, data: null };
}

export function getIntegrationCacheAge() {
    return cache.at ? Date.now() - cache.at : null;
}

export async function readIntegrations(env) {
    if (!env?.BETTER_AUTH_SECRET || !env?.DB) return null;
    if (Date.now() - cache.at < CACHE_TTL_MS) return cache.data;
    try {
        const row = await env.DB.prepare(
            `SELECT kunci_integrasi, updatedAt FROM sistem_ayarlari WHERE id = 'global-settings'`
        ).first();
        let data = null;
        if (row?.kunci_integrasi) {
            data = await decryptConfig(row.kunci_integrasi, env.BETTER_AUTH_SECRET);
            data.updatedAt = row.updatedAt || null;
        }
        cache = { at: Date.now(), data };
        return data;
    } catch (e) {
        console.warn('[Integration] Gagal membaca/menyahsulit kunci:', e.message);
        cache = { at: Date.now(), data: null };
        return null;
    }
}

export async function writeIntegrations(env, merged) {
    const blob = await encryptConfig(merged, env.BETTER_AUTH_SECRET);
    const row = await env.DB.prepare(
        `UPDATE sistem_ayarlari SET kunci_integrasi = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = 'global-settings'`
    ).bind(blob).run();
    invalidateIntegrationCache();
    return row;
}

/** Suntik override DB ke atas config global (objek singleton yang sama dibaca service). */
export async function applyOverrides(env, { log = false } = {}) {
    const data = await readIntegrations(env);
    if (!data) return false;
    if (data.toyyibpay?.userSecretKey) {
        config.toyyibpay.userSecretKey = data.toyyibpay.userSecretKey;
        config.toyyibpayUserSecretKey = data.toyyibpay.userSecretKey;
    }
    if (data.toyyibpay?.categoryCode) {
        config.toyyibpay.categoryCode = data.toyyibpay.categoryCode;
        config.toyyibpayCategoryCode = data.toyyibpay.categoryCode;
    }
    if (data.toyyibpay?.baseUrl) {
        config.toyyibpay.baseUrl = data.toyyibpay.baseUrl;
        config.toyyibpayBaseUrl = data.toyyibpay.baseUrl;
    }
    if (data.easyparcel?.clientId) config.easyparcelClientId = data.easyparcel.clientId;
    if (data.easyparcel?.clientSecret) config.easyparcelClientSecret = data.easyparcel.clientSecret;
    if (log && (data.toyyibpay || data.easyparcel)) {
        console.log('[Integration] Override kunci dari DB dipakai.');
    }
    return true;
}

export const mask = (v) => (v ? `••••${String(v).slice(-4)}` : '');

/** Uji sambungan ToyyibPay dengan kunci aktif (selepas override). */
export async function testToyyibpay() {
    const key = config.toyyibpay.userSecretKey;
    if (!key) return { ok: false, message: 'User Secret Key ToyyibPay belum diset.' };
    try {
        const res = await fetch(`${config.toyyibpay.baseUrl || 'https://toyyibpay.com'}/index.php/api/getBillCategoryList`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ userSecretKey: key }).toString()
        });
        const text = await res.text();
        let looksValid = false;
        try {
            const data = JSON.parse(text);
            looksValid = Array.isArray(data) || data?.status === '1' || data?.success === true || !!data?.CategoryCode;
        } catch { /* respon HTML = mungkin halaman ralat */ }
        return {
            ok: res.ok && looksValid,
            message: res.ok && looksValid
                ? 'Sambungan ToyyibPay OK — kunci diterima.'
                : `ToyyibPay tidak mengesahkan kunci (HTTP ${res.status}). Periksa User Secret Key & Category Code.`
        };
    } catch (e) {
        return { ok: false, message: 'Gagal menghubungi ToyyibPay: ' + e.message };
    }
}

/** Uji EasyParcel: client credentials + refresh token OAuth tersimpan. */
export async function testEasyParcel(env) {
    const clientId = env.EASYPARCEL_CLIENT_ID || config.easyparcelClientId || '';
    const clientSecret = env.EASYPARCEL_CLIENT_SECRET || config.easyparcelClientSecret || '';
    if (!clientId || !clientSecret) {
        return { ok: false, message: 'Client ID / Client Secret EasyParcel belum diset.' };
    }
    let refreshToken = env.EASYPARCEL_REFRESH_TOKEN || '';
    if (!refreshToken && env.DB) {
        try {
            const row = await env.DB.prepare(`SELECT kargo_ayarlari FROM sistem_ayarlari WHERE id = 'global-settings'`).first();
            const cfg = row?.kargo_ayarlari ? JSON.parse(row.kargo_ayarlari) : null;
            refreshToken = cfg?.easyparcel?.refresh_token || '';
        } catch { /* biarkan kosong */ }
    }
    if (!refreshToken) {
        return { ok: false, message: 'Kredensial OK tetapi OAuth belum disambung — klik "Sambung EasyParcel".' };
    }
    try {
        const basic = btoa(`${clientId}:${clientSecret}`);
        const res = await fetch('https://api.easyparcel.com/oauth/token', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${basic}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }).toString()
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.access_token) {
            if (env.DB) {
                await env.DB.prepare(
                    `UPDATE sistem_ayarlari SET kargo_ayarlari = json_patch(coalesce(kargo_ayarlari, '{}'), ?), updatedAt = CURRENT_TIMESTAMP WHERE id = 'global-settings'`
                ).bind(JSON.stringify({
                    easyparcel: {
                        access_token: data.access_token,
                        refresh_token: data.refresh_token || refreshToken,
                        expires_in: data.expires_in,
                        updated_at: new Date().toISOString()
                    }
                })).run();
            }
            return { ok: true, message: 'EasyParcel OK — token akses diperbaharui.' };
        }
        return { ok: false, message: `EasyParcel menolak kredensial (HTTP ${res.status}). Sambung semula OAuth jika perlu.` };
    } catch (e) {
        return { ok: false, message: 'Gagal menghubungi EasyParcel: ' + e.message };
    }
}