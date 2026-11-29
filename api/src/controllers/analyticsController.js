import { asyncHandler } from '../utils/asyncHandler.js';

export class AnalyticsController {
  constructor(prisma) {
    this.prisma = prisma;
  }

  getDashboard = asyncHandler(async (req, res) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalSubs,
      activeSubs,
      cancelledSubs,
      totalPoints,
      pointsUsed,
      recentSubs,
      recentOrders,
      topProducts,
      allOrdersForInsights
    ] = await Promise.all([
      this.prisma.langganan.count(),
      this.prisma.langganan.count({ where: { status: 'AKTIF' } }),
      this.prisma.langganan.count({ where: { status: 'DIBATALKAN' } }),
      this.prisma.points.aggregate({ _sum: { jumlahDiperoleh: true } }),
      this.prisma.points.aggregate({ _sum: { jumlahDigunakan: true } }),
      this.prisma.langganan.findMany({
        take: 5,
        orderBy: { olusturulmaTarihi: 'desc' },
        select: { id: true, eposta: true, ad: true, status: true, jumlahAkhir: true, olusturulmaTarihi: true }
      }),
      this.prisma.siparis.findMany({
        where: { olusturulmaTarihi: { gte: sevenDaysAgo } },
        select: { olusturulmaTarihi: true, toplamTutar: true, durum: true }
      }),
      this.prisma.urun.findMany({
        take: 5,
        orderBy: { satisAdedi: 'desc' },
        select: { id: true, ad: true, satisAdedi: true, fiyat: true }
      }),
      // Ringan: status + negeri sahaja untuk carta statusRingkasan & taburanGeografi
      this.prisma.siparis.findMany({
        select: { toplamTutar: true, durum: true, sehir: true }
      })
    ]);

    // Group orders by day
    const ordersByDay = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      ordersByDay[key] = { date: key, count: 0, total: 0 };
    }
    for (const o of recentOrders) {
      const key = new Date(o.olusturulmaTarihi).toISOString().slice(0, 10);
      if (ordersByDay[key]) {
        ordersByDay[key].count += 1;
        ordersByDay[key].total += Number(o.toplamTutar || 0);
      }
    }

    // Medan yang diharapkan frontend (AnalyticsTab + SalesAnalyticsCharts):

    // 1. jualanHarian: {tarikh, jumlah, pesanan}
    const jualanHarian = Object.values(ordersByDay).map(d => ({
      tarikh: d.date,
      jumlah: Number(d.total.toFixed(2)),
      pesanan: d.count
    }));

    // 2. topProduk: {nama, terjual, hasil}
    const topProduk = topProducts.map(p => ({
      nama: p.ad,
      terjual: Number(p.satisAdedi || 0),
      hasil: Number(((p.satisAdedi || 0) * Number(p.fiyat || 0)).toFixed(2))
    }));

    // 3. statusRingkasan: kumpul semua pesanan ikut durum
    const STATUS_MAP = {
      'BEKLEMEDE': 'menunggu', 'PENDING': 'menunggu',
      'DIPROSES': 'dibungkus', 'PREPARING': 'dibungkus', 'HAZIRLANIYOR': 'dibungkus',
      'KARGOLANDI': 'dipos', 'SHIPPED': 'dipos',
      'TESLIM_EDILDI': 'selesai', 'TAMAMLANDI': 'selesai', 'DELIVERED': 'selesai',
      'IPTAL_EDILDI': 'batal', 'CANCELLED': 'batal'
    };
    const statusRingkasan = { menunggu: 0, dibungkus: 0, dipos: 0, selesai: 0, batal: 0 };
    for (const o of allOrdersForInsights) {
      const k = STATUS_MAP[o.durum] || 'dibungkus';
      statusRingkasan[k] += 1;
    }

    // 4. taburanGeografi: kumpul ikut negeri -> zon Malaysia
    const zonOf = (sehir = '') => {
      const s = String(sehir).toLowerCase();
      if (s.includes('kedah')) return 'Kedah (Setempat)';
      if (s.includes('sabah') || s.includes('sarawak') || s.includes('labuan')) return 'Sabah & Sarawak';
      return 'Semenanjung';
    };
    const geoMap = {};
    for (const o of allOrdersForInsights) {
      const zon = zonOf(o.sehir);
      if (!geoMap[zon]) geoMap[zon] = { zon, pesanan: 0, jumlah: 0 };
      geoMap[zon].pesanan += 1;
      geoMap[zon].jumlah += Number(o.toplamTutar || 0);
    }
    const taburanGeografi = Object.values(geoMap).map(g => ({
      zon: g.zon,
      pesanan: g.pesanan,
      jumlah: Number(g.jumlah.toFixed(2))
    }));

    res.json({
      status: 'success',
      data: {
        subscriptions: { total: totalSubs, active: activeSubs, cancelled: cancelledSubs },
        points: { earned: totalPoints._sum.jumlahDiperoleh || 0, used: pointsUsed._sum.jumlahDigunakan || 0 },
        recentSubscriptions: recentSubs,
        ordersTrend: Object.values(ordersByDay),
        topProducts,
        // Medan yang diharapkan frontend (AnalyticsTab + SalesAnalyticsCharts):
        jualanHarian,
        topProduk,
        statusRingkasan,
        taburanGeografi
      }
    });
  });
}
