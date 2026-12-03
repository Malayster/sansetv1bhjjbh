import { Hono } from 'hono';
import crypto from 'node:crypto';
import { getPrisma } from '../prisma.js';
import { requireCustomer } from '../middlewares/customerAuth.js';

const router = new Hono();

router.use('*', requireCustomer);

async function withProducts(prisma, items) {
    const ids = items.map(i => i.urunId);
    const products = await prisma.urun.findMany({
        where: { id: { in: ids } },
        select: { id: true, ad: true, slug: true, fiyat: true, indirimliFiyat: true, resimUrl: true, aktif: true, stokAdedi: true }
    });
    const map = Object.fromEntries(products.map(p => [p.id, p]));
    return items.map(i => ({ ...i, urun: map[i.urunId] || null })).filter(i => i.urun && i.urun.aktif !== false);
}

// GET /api/v1/wishlist
router.get('/', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const prisma = getPrisma(c.env);
    const items = await prisma.wishlist.findMany({ where: { eposta: email }, orderBy: { olusturulmaTarihi: 'desc' } });
    return c.json({ status: 'success', data: await withProducts(prisma, items) });
});

// POST /api/v1/wishlist/:urunId
router.post('/:urunId', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const urunId = c.req.param('urunId');
    const prisma = getPrisma(c.env);
    const product = await prisma.urun.findFirst({ where: { id: urunId, aktif: true }, select: { id: true } });
    if (!product) return c.json({ status: 'error', errorMessage: 'Produk tidak dijumpai.' }, 404);
    await prisma.wishlist.upsert({
        where: { eposta_urunId: { eposta: email, urunId } },
        update: {},
        create: { id: crypto.randomUUID(), eposta: email, urunId }
    });
    return c.json({ status: 'success', message: 'Ditambah ke kegemaran.' });
});

// DELETE /api/v1/wishlist/:urunId
router.delete('/:urunId', async (c) => {
    const email = c.get('customerUser').email.toLowerCase();
    const urunId = c.req.param('urunId');
    const prisma = getPrisma(c.env);
    await prisma.wishlist.deleteMany({ where: { eposta: email, urunId } });
    return c.json({ status: 'success', message: 'Dibuang dari kegemaran.' });
});

export default router;