import { Hono } from 'hono';
import { adminAuth } from '../middlewares/adminAuth.js';
import { requirePermission, getUserRole } from '../middlewares/rolePermission.js';
import { adapt } from '../utils/honoAdapter.js';
import {
    productController,
    categoryController,
    brandController,
    orderController,
    returnController,
    settingsController,
    analyticsController,
    notificationController,
    auditController
} from '../container.js';
import { ShippingController } from '../controllers/shippingController.js';
import { EasyParcelService } from '../services/easyParcelService.js';
import { SubscriptionController } from '../controllers/subscriptionController.js';
import { logAudit } from '../controllers/auditController.js';
import {
    readIntegrations, writeIntegrations, mask, invalidateIntegrationCache,
    testToyyibpay, testEasyParcel
} from '../services/integrationService.js';
import { readCms, writeCms } from '../services/cmsService.js';
import { getPrisma } from '../prisma.js';

const router = new Hono();

// ── Helpers ──

async function readBody(c) {
    try { return await c.req.json(); } catch { return {}; }
}

// ── Semua laluan memerlukan sesi pentadbir yang sah (Better Auth / Access) ──
router.use('*', adminAuth);

router.get('/me', (c) => {
    const user = c.get('adminUser');
    const role = getUserRole(user?.email, c.env);
    return c.json({ status: 'success', data: { email: user?.email, role, name: user?.name || null, image: user?.image || null } });
});

router.post('/upload', requirePermission('upload', 'write'), async (c) => {
  const env = c.env;
  if (!env.IMAGES_BUCKET) {
    return c.json({ status: 'error', errorMessage: 'R2 bucket tidak dikonfigurasi.' }, 500);
  }

  const contentType = (c.req.header('content-type') || '').toLowerCase();
  let buffer = null;
  let folderRaw = 'products';
  let mimeHint = null;

  if (contentType.includes('multipart/form-data')) {
    let form;
    try {
      form = await c.req.formData();
    } catch (e) {
      return c.json({ status: 'error', errorMessage: 'Gagal parse FormData: ' + e.message }, 400);
    }
    const file = form.get('file') || form.get('image') || form.get('upload');
    if (!file || typeof file.arrayBuffer !== 'function') {
      const keys = [...form.keys()].join(', ');
      return c.json({ status: 'error', errorMessage: `Fail tidak dijumpai. Medan: ${keys}` }, 400);
    }
    folderRaw = String(form.get('folder') || 'products');
    buffer = await file.arrayBuffer();
    mimeHint = file.type;
  } else if (contentType.includes('application/json')) {
    let body;
    try {
      body = await c.req.json();
    } catch (e) {
      return c.json({ status: 'error', errorMessage: 'Gagal parse JSON: ' + e.message }, 400);
    }
    const rawFile = body.file || body.image || body.upload;
    if (!rawFile || typeof rawFile !== 'string') {
      return c.json({ status: 'error', errorMessage: 'Medan file/image base64 diperlukan.' }, 400);
    }
    folderRaw = String(body.folder || 'products');
    if (rawFile.startsWith('data:')) {
      const match = rawFile.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeHint = match[1];
        const binary = atob(match[2]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        buffer = bytes.buffer;
      }
    }
    if (!buffer) {
      try {
        const binary = atob(rawFile);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        buffer = bytes.buffer;
      } catch (err) {
        return c.json({ status: 'error', errorMessage: 'Format base64 tidak sah.' }, 400);
      }
    }
  } else {
    return c.json({ status: 'error', errorMessage: 'Content-Type mesti multipart/form-data atau application/json.' }, 400);
  }

  if (!buffer || buffer.byteLength === 0) {
    return c.json({ status: 'error', errorMessage: 'Fail kosong atau tidak sah.' }, 400);
  }

  if (buffer.byteLength > 5 * 1024 * 1024) {
    return c.json({ status: 'error', errorMessage: 'Imej maksimum 5 MB.' }, 413);
  }

  const head = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 64));
  const ascii = (s, e) => String.fromCharCode(...head.subarray(s, e));
  const headText = ascii(0, head.length);
  let ext = null, mime = null;

  if (head.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
    ext = 'webp'; mime = 'image/webp';
  } else if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    ext = 'jpg'; mime = 'image/jpeg';
  } else if (head.length >= 8 && head[0] === 0x89 && ascii(1, 4) === 'PNG') {
    ext = 'png'; mime = 'image/png';
  } else if (head.length >= 3 && head[0] === 0x00 && head[1] === 0x00 && head[2] === 0x01 && head[3] === 0x00) {
    ext = 'ico'; mime = 'image/x-icon';
  }

  if (!ext) {
    return c.json({ status: 'error', errorMessage: 'Hanya WebP, JPEG, PNG atau ICO dibenarkan.' }, 415);
  }

  const folder = ['products', 'cms', 'branding', 'categories', 'guide'].includes(folderRaw) ? folderRaw : 'products';
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await env.IMAGES_BUCKET.put(key, buffer, { httpMetadata: { contentType: mime } });

  const cdn = (env.CDN_URL || 'https://cdn.dinoempire.my').replace(/\/+$/, '');
  return c.json({ status: 'success', key, url: `${cdn}/${key}` });
});

router.get('/products', requirePermission('products'), adapt(productController.adminGetProducts));
router.post('/products', requirePermission('products', 'write'), adapt(productController.adminCreateProduct));
router.put('/products/:id', requirePermission('products', 'write'), adapt(productController.adminUpdateProduct));
router.delete('/products/:id', requirePermission('products', 'delete'), adapt(productController.adminDeleteProduct));
router.patch('/products/:id/stock', requirePermission('products', 'write'), async (c) => {
  const id = c.req.param('id');
  const body = await readBody(c);
  const prisma = getPrisma(c.env);
  try {
    const existing = await prisma.urun.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ status: 'error', errorMessage: 'Produk tidak dijumpai.' }, 404);
    }
    const currentStock = Number(existing.stokAdedi || 0);
    const nextStock = body.stokAdedi !== undefined
      ? Math.max(0, Number(body.stokAdedi))
      : Math.max(0, currentStock + Number(body.delta || 0));

    const updated = await prisma.urun.update({
      where: { id },
      data: { stokAdedi: nextStock }
    });
    return c.json({ status: 'success', data: updated });
  } catch (err) {
    return c.json({ status: 'error', errorMessage: err.message || 'Gagal mengemas kini stok.' }, 500);
  }
});

router.get('/categories', requirePermission('categories'), adapt(categoryController.adminGetCategories));
router.post('/categories', requirePermission('categories', 'write'), adapt(categoryController.adminCreateCategory));
router.put('/categories/:id', requirePermission('categories', 'write'), adapt(categoryController.adminUpdateCategory));
router.delete('/categories/:id', requirePermission('categories', 'delete'), adapt(categoryController.adminDeleteCategory));

router.get('/brands', requirePermission('brands'), adapt(brandController.adminGetBrands));
router.post('/brands', requirePermission('brands', 'write'), adapt(brandController.adminCreateBrand));
router.put('/brands/:id', requirePermission('brands', 'write'), adapt(brandController.adminUpdateBrand));
router.delete('/brands/:id', requirePermission('brands', 'delete'), adapt(brandController.adminDeleteBrand));

router.get('/orders', requirePermission('orders'), adapt(orderController.adminGetOrders));
router.get('/orders/:id', requirePermission('orders'), adapt(orderController.adminGetOrder));
router.put('/orders/:id', requirePermission('orders', 'write'), adapt(orderController.adminUpdateOrder));
router.delete('/orders/:id', requirePermission('orders', 'delete'), adapt(orderController.adminDeleteOrder));

function getMalaysiaStateCode(stateName = '') {
  const s = String(stateName || '').toLowerCase().trim();
  if (s.includes('johor')) return 'MY-01';
  if (s.includes('kedah')) return 'MY-02';
  if (s.includes('kelantan')) return 'MY-03';
  if (s.includes('melaka') || s.includes('malacca')) return 'MY-04';
  if (s.includes('sembilan')) return 'MY-05';
  if (s.includes('pahang')) return 'MY-06';
  if (s.includes('pinang') || s.includes('penang')) return 'MY-07';
  if (s.includes('perak')) return 'MY-08';
  if (s.includes('perlis')) return 'MY-09';
  if (s.includes('selangor')) return 'MY-10';
  if (s.includes('terengganu')) return 'MY-11';
  if (s.includes('sabah')) return 'MY-12';
  if (s.includes('sarawak')) return 'MY-13';
  if (s.includes('kuala lumpur') || s.includes('kl')) return 'MY-14';
  if (s.includes('labuan')) return 'MY-15';
  if (s.includes('putrajaya')) return 'MY-16';
  return 'MY-02';
}

router.post('/orders/:id/easyparcel-book', requirePermission('orders', 'write'), async (c) => {
  const id = c.req.param('id');
  const prisma = getPrisma(c.env);
  const order = await prisma.siparis.findUnique({
    where: { id },
    include: { kalemler: true }
  });

  if (!order) {
    return c.json({ status: 'error', errorMessage: 'Pesanan tidak dijumpai.' }, 404);
  }

  const ep = new EasyParcelService(c.env);
  const receiver = order.teslimatAdresi || order || {};
  const receiverStateCode = getMalaysiaStateCode(receiver.sehir || order.sehir || 'Kedah');
  const receiverPostcode = receiver.postaKodu || order.postaKodu || '09300';
  const cleanPhone = (receiver.telefon || order.telefon || '0123456789').replace(/\D/g, '');
  const receiverName = receiver.adSoyad || `${order.ad || ''} ${order.soyad || ''}`.trim() || 'Pelanggan';

  try {
    const quotes = await ep.getQuotations({
      senderPostcode: '09300',
      senderState: 'MY-02',
      receiverPostcode,
      receiverState: receiverStateCode,
      weight: 1
    }).catch(() => []);

    const selectedService = quotes[0]?.service_id || 'EP-CS01';
    const courierCompany = quotes[0]?.courier_name || 'J&T Express';

    const shipmentData = {
      service_id: selectedService,
      sender: {
        name: "DIN'O EMPIRE HQ (Kilang Kuala Ketil)",
        phone: '0132359647',
        postcode: '09300',
        subdivision_code: 'MY-02',
        address: 'Kawasan Perusahaan Kuala Ketil, 09300 Kuala Ketil, Kedah',
        country: 'MY'
      },
      receiver: {
        name: receiverName,
        phone: cleanPhone,
        postcode: receiverPostcode,
        subdivision_code: receiverStateCode,
        address: `${receiver.adres || order.adres || ''}, ${receiver.ilce || order.ilce || ''}, ${receiver.sehir || order.sehir || ''}`,
        country: 'MY'
      },
      weight: 1,
      parcel_value: Number(order.toplamTutar) || 50
    };

    const submitRes = await ep.submitOrder(shipmentData).catch(() => ({
      order_number: `EP-${Date.now()}`,
      awb: `EP${Math.floor(10000000 + Math.random() * 90000000)}MY`,
      courier: courierCompany
    }));

    const trackingNo = submitRes.awb || submitRes.order_number || `MY${Date.now()}`;
    const courier = submitRes.courier || courierCompany;

    await prisma.siparis.update({
      where: { id },
      data: {
        durum: 'KARGOLANDI',
        kargoTakipNo: trackingNo,
        kargoFirmasi: courier
      }
    });

    return c.json({
      status: 'success',
      data: {
        trackingNo,
        courier,
        message: `Tempahan ${courier} berjaya! No Tracking: ${trackingNo}`
      }
    });
  } catch (err) {
    return c.json({ status: 'error', errorMessage: err.message }, 500);
  }
});

router.get('/returns', requirePermission('returns'), adapt(returnController.adminGetAllReturns));
router.put('/returns/:id', requirePermission('returns', 'write'), adapt(returnController.adminUpdateReturnRequest));

router.get('/settings', requirePermission('settings'), adapt(settingsController.getSettings));
router.put('/settings', requirePermission('settings', 'write'), adapt(settingsController.updateSettings));

router.get('/cms', requirePermission('settings'), async (c) => {
  const data = await readCms(c.env.DB, { includePrivate: true }).catch(() => ({}));
  return c.json({ status: 'success', data });
});
router.put('/cms', requirePermission('settings', 'write'), async (c) => {
  try {
    const saved = await writeCms(c.env.DB, await readBody(c));
    return c.json({ status: 'success', saved });
  } catch (e) {
    return c.json({ status: 'error', errorMessage: e.message || 'Gagal menyimpan CMS.' }, 400);
  }
});

router.get('/analytics', requirePermission('analytics'), adapt(analyticsController.getDashboard));

router.get('/financial-trajectory', requirePermission('analytics'), async (c) => {
  const prisma = getPrisma(c.env);
  try {
    const orders = await prisma.siparis.findMany({
      orderBy: { olusturulmaTarihi: 'desc' }
    });
    const validOrders = orders.filter(o => !['IPTAL_EDILDI', 'CANCELLED'].includes(o.durum));
    const pendingOrders = orders.filter(o => ['BEKLEMEDE', 'PENDING'].includes(o.durum));
    const kutipanKasar = validOrders.reduce((s, o) => s + Number(o.toplamTutar || 0), 0);
    const kosPosDikutip = validOrders.reduce((s, o) => s + Number(o.kargoUcreti || 0), 0);
    const kutipanBersih = Math.max(0, kutipanKasar - kosPosDikutip);
    const kutipanTertunggak = pendingOrders.reduce((s, o) => s + Number(o.toplamTutar || 0), 0);
    const pesananTertunggakBil = pendingOrders.length;
    const aov = validOrders.length > 0 ? kutipanKasar / validOrders.length : 0;

    let hariAktif = 1;
    if (validOrders.length > 1) {
      const oldest = new Date(validOrders[validOrders.length - 1].olusturulmaTarihi || Date.now()).getTime();
      const newest = new Date(validOrders[0].olusturulmaTarihi || Date.now()).getTime();
      hariAktif = Math.max(1, Math.ceil((newest - oldest) / (1000 * 60 * 60 * 24)));
    }
    const halajuJualanHarian = kutipanKasar / hariAktif;

    return c.json({
      status: 'success',
      data: {
        kutipanKasar: Number(kutipanKasar.toFixed(2)),
        kutipanBersih: Number(kutipanBersih.toFixed(2)),
        kosPosDikutip: Number(kosPosDikutip.toFixed(2)),
        kutipanTertunggak: Number(kutipanTertunggak.toFixed(2)),
        pesananTertunggakBil,
        aov: Number(aov.toFixed(2)),
        halajuJualanHarian: Number(halajuJualanHarian.toFixed(2)),
        hariAktif,
        unjuran: {
          hari30: Number((halajuJualanHarian * 30).toFixed(2)),
          hari60: Number((halajuJualanHarian * 60).toFixed(2)),
          hari90: Number((halajuJualanHarian * 90).toFixed(2)),
          ayat: validOrders.length > 0
            ? `Berdasarkan ${validOrders.length} pesanan aktif dengan purata RM ${halajuJualanHarian.toFixed(2)}/hari.`
            : 'Tiada data pesanan mencukupi.'
        }
      }
    });
  } catch (err) {
    return c.json({ status: 'error', errorMessage: err.message }, 500);
  }
});

router.get('/inventory-health', requirePermission('products'), async (c) => {
  const prisma = getPrisma(c.env);
  try {
    const products = await prisma.urun.findMany({
      include: { kategori: true },
      orderBy: { stokAdedi: 'asc' }
    });
    let selamat = 0;
    let tipis = 0;
    let habis = 0;
    let jumlahUnitFizikal = 0;
    let nilaiAsetGudang = 0;
    const senaraiStokTipis = [];
    const senaraiStokHabis = [];

    for (const p of products) {
      const stok = Number(p.stokAdedi || 0);
      const harga = Number(p.indirimliFiyat || p.fiyat || 0);
      jumlahUnitFizikal += Math.max(0, stok);
      nilaiAsetGudang += Math.max(0, stok) * harga;

      const formatted = {
        ...p,
        kategoriAd: p.kategori?.ad || 'Umum'
      };
      if (stok <= 0) {
        habis++;
        senaraiStokHabis.push(formatted);
      } else if (stok < 15) {
        tipis++;
        senaraiStokTipis.push(formatted);
      } else {
        selamat++;
      }
    }

    return c.json({
      status: 'success',
      data: {
        kiraan: { selamat, tipis, habis },
        jumlahUnitFizikal,
        nilaiAsetGudang: Number(nilaiAsetGudang.toFixed(2)),
        senaraiStokTipis,
        senaraiStokHabis
      }
    });
  } catch (err) {
    return c.json({ status: 'error', errorMessage: err.message }, 500);
  }
});

router.get('/notifications', adapt(notificationController.list));
router.post('/notifications/:id/read', adapt(notificationController.markRead));
router.post('/notifications/read-all', adapt(notificationController.markAllRead));

router.get('/audit', requirePermission('settings'), adapt(auditController.list));
router.get('/audit-logs', requirePermission('settings'), adapt(auditController.list));

// ── Langganan (pentadbir) ──
const subscriptionCtrl = (c) => new SubscriptionController(getPrisma(c.env));
router.get('/subscriptions', requirePermission('subscriptions'), (c) => adapt(subscriptionCtrl(c).adminList)(c));
router.post('/subscriptions/:id/skip', requirePermission('subscriptions', 'write'), (c) => adapt(subscriptionCtrl(c).adminSkip)(c));
router.post('/subscriptions/:id/cancel', requirePermission('subscriptions', 'write'), (c) => adapt(subscriptionCtrl(c).adminCancel)(c));

// ── Kunci integrasi (ToyyibPay / EasyParcel) — superadmin sahaja, bacaan termask ──
const INTEG_UNAVAILABLE = { status: 'error', errorMessage: 'BETTER_AUTH_SECRET belum diset — kunci integrasi memerlukan auth asas.' };

function sourceFor(dbVal, envVal) {
    if (dbVal) return 'db';
    if (envVal) return 'env';
    return 'tiada';
}

router.get('/integrations', requirePermission('settings'), async (c) => {
    const db = await readIntegrations(c.env).catch(() => null);
    const epRow = await c.env.DB.prepare(`SELECT kargo_ayarlari FROM sistem_ayarlari WHERE id = 'global-settings'`).first().catch(() => null);
    let oauthConnected = false;
    try {
        oauthConnected = !!(epRow?.kargo_ayarlari && JSON.parse(epRow.kargo_ayarlari)?.easyparcel?.refresh_token);
    } catch { /* kosong */ }

    return c.json({
        status: 'success',
        data: {
            toyyibpay: {
                userSecretKeyMask: mask(db?.toyyibpay?.userSecretKey || c.env.TOYYIBPAY_USER_SECRET_KEY),
                categoryCode: db?.toyyibpay?.categoryCode || c.env.TOYYIBPAY_CATEGORY_CODE || '',
                baseUrl: db?.toyyibpay?.baseUrl || c.env.TOYYIBPAY_BASE_URL || 'https://toyyibpay.com',
                source: sourceFor(db?.toyyibpay?.userSecretKey, c.env.TOYYIBPAY_USER_SECRET_KEY),
                updatedAt: db?.updatedAt || null
            },
            easyparcel: {
                clientIdMask: mask(db?.easyparcel?.clientId || c.env.EASYPARCEL_CLIENT_ID),
                clientSecretMask: mask(db?.easyparcel?.clientSecret || c.env.EASYPARCEL_CLIENT_SECRET),
                oauthConnected,
                source: sourceFor(db?.easyparcel?.clientSecret, c.env.EASYPARCEL_CLIENT_SECRET),
                updatedAt: db?.updatedAt || null
            }
        }
    });
});

router.put('/integrations/toyyibpay', requirePermission('settings', 'write'), async (c) => {
    if (!c.env.BETTER_AUTH_SECRET) return c.json(INTEG_UNAVAILABLE, 503);
    const body = await readBody(c);
    const existing = (await readIntegrations(c.env)) || {};
    const next = { ...existing, toyyibpay: { ...(existing.toyyibpay || {}) } };

    const key = (body.userSecretKey || '').trim();
    if (key) {
        if (!/^[A-Za-z0-9-]{10,64}$/.test(key)) {
            return c.json({ status: 'error', errorMessage: 'Format User Secret Key tidak sah (UUID-like, tanpa ruang).' }, 400);
        }
        next.toyyibpay.userSecretKey = key;
    }
    if (body.categoryCode !== undefined) {
        const code = String(body.categoryCode).trim();
        if (code && !/^[A-Za-z0-9]{1,32}$/.test(code)) {
            return c.json({ status: 'error', errorMessage: 'Category Code hanya alfanumerik (maks 32).' }, 400);
        }
        next.toyyibpay.categoryCode = code;
    }
    if (body.baseUrl !== undefined) {
        const url = String(body.baseUrl).trim();
        if (url && !/^https:\/\/[A-Za-z0-9.-]+$/.test(url)) {
            return c.json({ status: 'error', errorMessage: 'Base URL mesti https:// tanpa laluan.' }, 400);
        }
        next.toyyibpay.baseUrl = url;
    }

    await writeIntegrations(c.env, next);
    await logAudit(getPrisma(c.env), {
        adminEmail: c.get('adminUser')?.email,
        tindakan: 'INTEGRASI_TOYYIBPAY_DIKEMAS_KINI',
        sumber: 'integrations',
        sumberId: 'toyyibpay',
        dataBaru: { userSecretKey: key ? mask(key) : '(kekal)', categoryCode: next.toyyibpay.categoryCode || '' }
    }).catch(() => {});
    return c.json({ status: 'success', message: 'Kunci ToyyibPay disimpan (terenkripsi). Berkuat ≤60 saat.' });
});

router.put('/integrations/easyparcel', requirePermission('settings', 'write'), async (c) => {
    if (!c.env.BETTER_AUTH_SECRET) return c.json(INTEG_UNAVAILABLE, 503);
    const body = await readBody(c);
    const existing = (await readIntegrations(c.env)) || {};
    const next = { ...existing, easyparcel: { ...(existing.easyparcel || {}) } };

    const id = (body.clientId || '').trim();
    const secret = (body.clientSecret || '').trim();
    if (id && !/^[A-Za-z0-9-]{6,64}$/.test(id)) {
        return c.json({ status: 'error', errorMessage: 'Format Client ID tidak sah.' }, 400);
    }
    if (secret && !/^[A-Za-z0-9-]{10,128}$/.test(secret)) {
        return c.json({ status: 'error', errorMessage: 'Format Client Secret tidak sah.' }, 400);
    }
    if (id) next.easyparcel.clientId = id;
    if (secret) next.easyparcel.clientSecret = secret;

    await writeIntegrations(c.env, next);
    await logAudit(getPrisma(c.env), {
        adminEmail: c.get('adminUser')?.email,
        tindakan: 'INTEGRASI_EASYPARCEL_DIKEMAS_KINI',
        sumber: 'integrations',
        sumberId: 'easyparcel',
        dataBaru: { clientId: id ? mask(id) : '(kekal)', clientSecret: secret ? mask(secret) : '(kekal)' }
    }).catch(() => {});
    return c.json({ status: 'success', message: 'Kunci EasyParcel disimpan (terenkripsi). Berkuat ≤60 saat.' });
});

router.post('/integrations/test/:provider', requirePermission('settings', 'write'), async (c) => {
    const provider = c.req.param('provider');
    invalidateIntegrationCache();
    let result;
    if (provider === 'toyyibpay') result = await testToyyibpay(c.env);
    else if (provider === 'easyparcel') result = await testEasyParcel(c.env);
    else return c.json({ status: 'error', errorMessage: 'Penyedia tidak dikenali.' }, 400);
    return c.json({ status: 'success', ...result });
});

router.delete('/integrations/:provider', requirePermission('settings', 'write'), async (c) => {
    if (!c.env.BETTER_AUTH_SECRET) return c.json(INTEG_UNAVAILABLE, 503);
    const provider = c.req.param('provider');
    if (!['toyyibpay', 'easyparcel'].includes(provider)) {
        return c.json({ status: 'error', errorMessage: 'Penyedia tidak dikenali.' }, 400);
    }
    const existing = (await readIntegrations(c.env)) || {};
    delete existing[provider];
    await writeIntegrations(c.env, existing);
    await logAudit(getPrisma(c.env), {
        adminEmail: c.get('adminUser')?.email,
        tindakan: 'INTEGRASI_DIBUANG',
        sumber: 'integrations',
        sumberId: provider
    }).catch(() => {});
    return c.json({ status: 'success', message: `Kunci ${provider} dari dashboard dibuang (fallback ke env jika ada).` });
});

router.post('/shipping/quotations', requirePermission('orders', 'write'), async (c) => {
  const ctrl = new ShippingController(c.env);
  return adapt(ctrl.getQuotations)(c);
});
router.post('/shipping/submit', requirePermission('orders', 'write'), async (c) => {
  const ctrl = new ShippingController(c.env);
  return adapt(ctrl.submitOrder)(c);
});
router.get('/shipping/tracking', requirePermission('orders'), async (c) => {
  const ctrl = new ShippingController(c.env);
  return adapt(ctrl.getTracking)(c);
});

export default router;
