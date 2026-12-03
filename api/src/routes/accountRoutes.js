import { Hono } from 'hono';
import crypto from 'node:crypto';
import { getPrisma } from '../prisma.js';
import { requireCustomer } from '../middlewares/customerAuth.js';

const BONUS_POINTS = 10;

const router = new Hono();

router.use('*', requireCustomer);

function kodRujukan(secret, email) {
    return crypto.createHmac('sha256', secret).update(email).digest('base64url').slice(0, 8).toUpperCase();
}

// GET /api/v1/account/overview
router.get('/overview', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const prisma = getPrisma(c.env);
    const [pesananBilang, pesananSelesai, pesananAktif, langgananAktif, points] = await Promise.all([
        prisma.siparis.count({ where: { eposta: email } }),
        prisma.siparis.count({ where: { eposta: email, durum: 'TAMAMLANDI' } }),
        prisma.siparis.count({ where: { eposta: email, durum: { in: ['BEKLEMEDE', 'HAZIRLANIYOR', 'KARGOLANDI'] } } }),
        prisma.langganan.count({ where: { eposta: email, status: 'AKTIF' } }),
        prisma.points.findUnique({ where: { eposta: email } }),
    ]);
    return c.json({
        status: 'success',
        data: {
            pesananBilang,
            pesananSelesai,
            pesananAktif,
            langgananAktif,
            points: points?.baki ?? 0,
            ahliSejak: c.get('customerUser').createdAt ?? null,
        }
    });
});

// GET /api/v1/account/referral
router.get('/referral', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const db = c.env.DB;
    const row = await db.prepare('SELECT rujukanKod, dirujukOleh FROM user WHERE email = ?').bind(email).first();
    let kod = row?.rujukanKod;
    if (!kod) {
        if (!c.env.BETTER_AUTH_SECRET) {
            return c.json({ status: 'error', errorMessage: 'Ciri rujukan belum tersedia.' }, 503);
        }
        kod = kodRujukan(c.env.BETTER_AUTH_SECRET, email);
        await db.prepare('UPDATE user SET rujukanKod = ? WHERE email = ?').bind(kod, email).run();
    }
    const d = await db.prepare('SELECT COUNT(*) AS n FROM user WHERE dirujukOleh = ?').bind(email).first();
    const jumlahDirujuk = d?.n || 0;
    return c.json({
        status: 'success',
        data: {
            kod,
            jumlahDirujuk,
            bonusPoints: jumlahDirujuk * BONUS_POINTS,
            link: `https://dinoempire.my/?ref=${kod}`,
        }
    });
});

// POST /api/v1/account/referral/claim { kod }
router.post('/referral/claim', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const body = await c.req.json().catch(() => ({}));
    const kod = String(body?.kod || '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{6,16}$/.test(kod)) {
        return c.json({ status: 'error', errorMessage: 'Kod rujukan tidak sah.' }, 400);
    }
    const db = c.env.DB;
    const me = await db.prepare('SELECT dirujukOleh FROM user WHERE email = ?').bind(email).first();
    if (!me) return c.json({ status: 'error', errorMessage: 'Akaun tidak dijumpai.' }, 404);
    if (me.dirujukOleh) {
        return c.json({ status: 'success', message: 'Ganjaran rujukan sudah ditebus sebelum ini.', data: { bonus: 0, sudah: true } });
    }
    const ref = await db.prepare('SELECT email, rujukanKod FROM user WHERE rujukanKod = ?').bind(kod).first();
    const refEmail = (ref?.email || '').toLowerCase();
    if (!refEmail || refEmail === email) {
        return c.json({ status: 'error', errorMessage: 'Kod rujukan tidak dikenali.' }, 400);
    }
    await db.prepare('UPDATE user SET dirujukOleh = ? WHERE email = ?').bind(refEmail, email).run();

    const prisma = getPrisma(c.env);
    for (const e of [email, refEmail]) {
        await prisma.points.upsert({
            where: { eposta: e },
            update: { baki: { increment: BONUS_POINTS }, jumlahDiperoleh: { increment: BONUS_POINTS } },
            create: { eposta: e, baki: BONUS_POINTS, jumlahDiperoleh: BONUS_POINTS }
        });
        await prisma.pointsLog.create({
            data: { eposta: e, jumlah: BONUS_POINTS, jenis: 'DAPAT', nota: 'Ganjaran program rujukan', rujukan: kod }
        });
    }
    return c.json({
        status: 'success',
        message: `Anda dan penunjuk anda masing-masing menerima ${BONUS_POINTS} points (RM${BONUS_POINTS}).`,
        data: { bonus: BONUS_POINTS }
    });
});

export default router;