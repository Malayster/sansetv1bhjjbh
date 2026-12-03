import { asyncHandler } from '../utils/asyncHandler.js';
import crypto from 'crypto';

const TIERS = [
  { min: 50, discount: 5 },
  { min: 100, discount: 10 },
  { min: 150, discount: 15 },
];

function calculateDiscount(total) {
  let discount = 0;
  for (const tier of TIERS) {
    if (total >= tier.min) discount = tier.discount;
  }
  return discount;
}

function generateToken() {
  return crypto.randomBytes(16).toString('hex');
}

// Fallback transisi untuk pautan email+token lama; buang selepas semua pelanggan beralih ke akaun.
function legacyTokensAllowed(req) {
  return req.env?.ALLOW_LEGACY_SUBSCRIPTION_TOKENS === 'true';
}

export class SubscriptionController {
  constructor(prisma) {
    this.prisma = prisma;
  }

  createSubscription = asyncHandler(async (req, res) => {
    const eposta = req.user.email.toLowerCase();
    const { ad, soyad, telefon, alamat, sehir, poskod, frekuensi, items } = req.body;

    if (!ad || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: 'error', errorMessage: 'Maklumat tidak lengkap.' });
    }

    const productIds = [...new Set(items.map(i => i.urunId))];
    const products = await this.prisma.urun.findMany({
      where: { id: { in: productIds }, aktif: true }
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ status: 'error', errorMessage: 'Sesetengah produk tidak sah.' });
    }

    let jumlahAsas = 0;
    const itemData = items.map(item => {
      const prod = products.find(p => p.id === item.urunId);
      const harga = prod.indirimliFiyat || prod.fiyat;
      const qty = Math.max(1, parseInt(item.kuantiti || 1, 10));
      jumlahAsas += harga * qty;
      return { urunId: item.urunId, kuantiti: qty, harga };
    });

    const diskaunPeratus = calculateDiscount(jumlahAsas);
    const jumlahAkhir = jumlahAsas * (1 - diskaunPeratus / 100);

    const nextDate = new Date();
    if (frekuensi === '2_MINGGU') {
      nextDate.setDate(nextDate.getDate() + 14);
    } else {
      nextDate.setMonth(nextDate.getMonth() + 1);
    }

    const accessToken = generateToken();

    const langganan = await this.prisma.langganan.create({
      data: {
        eposta,
        ad,
        soyad: soyad || '',
        telefon: telefon || '',
        alamat: alamat || '',
        sehir: sehir || '',
        poskod: poskod || '',
        frekuensi: frekuensi || 'BULANAN',
        tarikhSeterusnya: nextDate,
        diskaunPeratus,
        jumlahAsas,
        jumlahAkhir,
        paymentToken: accessToken,
        items: { create: itemData }
      },
      include: { items: { include: { urun: true } } }
    });

    res.json({ status: 'success', data: { ...langganan, accessToken } });
  });

  getMySubscriptions = asyncHandler(async (req, res) => {
    let where;
    if (req.user) {
      where = { eposta: req.user.email.toLowerCase(), status: { not: 'DIBATALKAN' } };
    } else if (legacyTokensAllowed(req) && req.query.eposta && req.query.token) {
      where = { eposta: req.query.eposta.toLowerCase(), paymentToken: req.query.token, status: { not: 'DIBATALKAN' } };
    } else {
      return res.status(401).json({ status: 'error', errorMessage: 'Sila log masuk dahulu.' });
    }

    const list = await this.prisma.langganan.findMany({
      where,
      include: { items: { include: { urun: true } } },
      orderBy: { olusturulmaTarihi: 'desc' }
    });

    res.json({ status: 'success', data: list });
  });

  skipNext = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!req.user && !legacyTokensAllowed(req)) {
      return res.status(401).json({ status: 'error', errorMessage: 'Sila log masuk dahulu.' });
    }
    const existing = await this.findOwned(req, id);
    if (!existing) {
      return res.status(403).json({ status: 'error', errorMessage: 'Langganan ini bukan milik anda.' });
    }

    const updated = await this.prisma.langganan.update({
      where: { id },
      data: { skipSeterusnya: true }
    });
    res.json({ status: 'success', data: updated });
  });

  cancel = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!req.user && !legacyTokensAllowed(req)) {
      return res.status(401).json({ status: 'error', errorMessage: 'Sila log masuk dahulu.' });
    }
    const existing = await this.findOwned(req, id);
    if (!existing) {
      return res.status(403).json({ status: 'error', errorMessage: 'Langganan ini bukan milik anda.' });
    }

    const updated = await this.prisma.langganan.update({
      where: { id },
      data: { status: 'DIBATALKAN' }
    });
    res.json({ status: 'success', data: updated });
  });

  findOwned(req, id) {
    if (req.user) {
      return this.prisma.langganan.findFirst({ where: { id, eposta: req.user.email.toLowerCase() } });
    }
    if (legacyTokensAllowed(req) && req.body?.token) {
      return this.prisma.langganan.findFirst({ where: { id, paymentToken: req.body.token } });
    }
    return null;
  }

  adminList = asyncHandler(async (req, res) => {
    const list = await this.prisma.langganan.findMany({
      include: { items: { include: { urun: true } } },
      orderBy: { olusturulmaTarihi: 'desc' },
      take: 100
    });
    // Jangan dedahkan token akses pelanggan kepada panel admin.
    res.json({ status: 'success', data: list.map(({ paymentToken, ...rest }) => rest) });
  });

  // Dipanggil dari /api/v1/admin/subscriptions/:id/* (dilindungi adminAuth).
  adminSkip = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await this.prisma.langganan.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ status: 'error', errorMessage: 'Langganan tidak dijumpai.' });
    const updated = await this.prisma.langganan.update({ where: { id }, data: { skipSeterusnya: true } });
    const { paymentToken, ...data } = updated;
    res.json({ status: 'success', data });
  });

  adminCancel = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await this.prisma.langganan.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ status: 'error', errorMessage: 'Langganan tidak dijumpai.' });
    const updated = await this.prisma.langganan.update({ where: { id }, data: { status: 'DIBATALKAN' } });
    const { paymentToken, ...data } = updated;
    res.json({ status: 'success', data });
  });
}
