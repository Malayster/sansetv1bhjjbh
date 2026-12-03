import { Hono } from 'hono';
import crypto from 'crypto';
import { adminAuth } from '../middlewares/adminAuth.js';
import { config } from '../config.js';

const router = new Hono();

const epClientId = (c) => c.env.EASYPARCEL_CLIENT_ID || config.easyparcelClientId || '';
const epClientSecret = (c) => c.env.EASYPARCEL_CLIENT_SECRET || config.easyparcelClientSecret || '';

const escapeHtml = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const page = (title, color, body) => `
  <html><body style="font-family:system-ui;padding:40px;background:#020507;color:#fff">
    <h2 style="color:${color}">${title}</h2>${body}
  </body></html>`;

async function getKv(db, key) {
    const row = await db.prepare(`SELECT kandunganJson FROM cms_kandungan WHERE kunci = ?`).bind(key).first();
    if (!row) return null;
    try { return JSON.parse(row.kandunganJson); } catch { return null; }
}

// Mula aliran OAuth — HANYA pentadbir. state disimpan pelayan untuk disahkan pada callback.
router.get('/connect', adminAuth, (c) => {
    const clientId = epClientId(c);
    if (!clientId) {
        return c.html(page('EasyParcel belum dikonfigurasi', '#ef4444',
            '<p style="color:#aaa">Set EASYPARCEL_CLIENT_ID / EASYPARCEL_CLIENT_SECRET sebagai secret terlebih dahulu.</p>'), 503);
    }
    const redirectUri = c.env.EASYPARCEL_REDIRECT_URI || 'https://www.dinoempire.my/api/v1/easyparcel/callback';
    const state = crypto.randomUUID();

    return c.env.DB.prepare(
        `INSERT OR REPLACE INTO cms_kandungan (kunci, kandunganJson, guncellenmeTarihi) VALUES ('ep_oauth_state', ?1, CURRENT_TIMESTAMP)`
    ).bind(JSON.stringify({ state, expires: Date.now() + 10 * 60 * 1000 })).run().then(() => {
        const url = `https://api.easyparcel.com/oauth/authorize?client_id=${encodeURIComponent(clientId)}`
            + `&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}`;
        return c.redirect(url, 302);
    });
});

router.get('/callback', async (c) => {
    const code = c.req.query('code');
    const error = c.req.query('error');
    const state = c.req.query('state');

    if (error) {
        return c.html(page('EasyParcel OAuth Error', '#ef4444',
            `<p style="color:#aaa">${escapeHtml(error)}</p><p style="color:#888">${escapeHtml(c.req.query('error_description') || '')}</p>`));
    }

    if (!code) {
        return c.html(page('EasyParcel OAuth Gateway', '#10b981',
            '<p style="color:#aaa">Tiada parameter kod pengesahan (code). Sila mulakan sambungan dari panel pentadbir.</p>'));
    }

    // Sahkan state anti-CSRF: tanpa ini penyerang boleh pautkan kod OAuth miliknya
    // ke token kilang dan menyimpang data alamat kurier.
    if (c.env.DB && state) {
        const saved = await getKv(c.env.DB, 'ep_oauth_state').catch(() => null);
        const valid = saved && saved.state === state && Date.now() < saved.expires;
        await c.env.DB.prepare(`DELETE FROM cms_kandungan WHERE kunci = 'ep_oauth_state'`).run().catch(() => {});
        if (!valid) {
            return c.html(page('Pengesahan Gagal', '#ef4444',
                '<p style="color:#aaa">Parameter state tidak sah atau telah tamat tempoh. Mulakan semula dari panel pentadbir.</p>'), 403);
        }
    } else if (c.env.DB) {
        return c.html(page('Pengesahan Gagal', '#ef4444',
            '<p style="color:#aaa">Tiada state OAuth dikesan. Mulakan sambungan dari panel pentadbir.</p>'), 403);
    }

    const clientId = epClientId(c);
    const clientSecret = epClientSecret(c);
    const redirectUri = c.env.EASYPARCEL_REDIRECT_URI || `https://www.dinoempire.my/api/v1/easyparcel/callback`;

    const basic = btoa(`${clientId}:${clientSecret}`);
    const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri
    });

    try {
        const res = await fetch('https://api.easyparcel.com/oauth/token', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${basic}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body
        });
        const data = await res.json();

        if (!res.ok) {
            return c.html(page('Pertukaran Token Gagal', '#ef4444',
                `<pre style="background:#060d11;padding:16px;border-radius:12px;border:1px solid #333;color:#fca5a5">${escapeHtml(JSON.stringify(data, null, 2))}</pre>`));
        }

        // Auto-save tokens into D1 database if DB is available (Plan 1: Sovereign Auto-Pilot)
        let autoSaved = false;
        if (c.env.DB) {
            try {
                await c.env.DB.prepare(
                    `INSERT INTO sistem_ayarlari (id, kargo_ayarlari, updatedAt) 
                     VALUES ('global-settings', ?1, datetime('now'))
                     ON CONFLICT(id) DO UPDATE SET 
                       kargo_ayarlari = json_patch(coalesce(kargo_ayarlari, '{}'), ?1),
                       updatedAt = datetime('now')`
                ).bind(JSON.stringify({
                    easyparcel: {
                        access_token: data.access_token,
                        refresh_token: data.refresh_token,
                        expires_in: data.expires_in,
                        updated_at: new Date().toISOString()
                    }
                })).run();
                autoSaved = true;
            } catch (dbErr) {
                console.warn('DB token auto-save error:', dbErr.message);
            }
        }

        return c.html(page('Integrasi EasyParcel Berjaya', '#10b981', `
            <p style="color:rgba(255,255,255,0.7);font-size:14px">
                ${autoSaved
                    ? 'Token akses dan refresh token telah <strong>disimpan secara automatik</strong> ke dalam pangkalan data Cloudflare D1. Sistem penghantaran kini bersedia untuk penempahan kurier automatik!'
                    : 'Token telah dijana. Salin ke persekitaran anda (paparan token dimatikan demi keselamatan).'}
            </p>
            <p style="margin-top:24px"><a style="display:inline-block;background:#10b981;color:#000;font-weight:900;padding:12px 24px;border-radius:12px;text-decoration:none;font-size:13px" href="https://admin.dinoempire.my">Kembali ke Dashboard Pentadbir &rarr;</a></p>
        `));
    } catch (e) {
        return c.html(page('Ralat Sambungan', '#ef4444',
            `<pre style="color:#aaa">${escapeHtml(e.message)}</pre>`));
    }
});

export default router;