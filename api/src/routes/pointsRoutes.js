import { Hono } from 'hono';
import { getPrisma } from '../prisma.js';
import { PointsController } from '../controllers/pointsController.js';
import { adapt } from '../utils/honoAdapter.js';
import { adminAuth } from '../middlewares/adminAuth.js';

const router = new Hono();

router.get('/balance', async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.getBalance)(c);
});

// Pengkreditan dan pembelanjarian point hanya melalui aliran server
// (checkout mengreditkan point secara dalaman dalam orderService).
// Endpoint ini pernah terbuka kepada umum dan membenarkan sesiapa
// menambah point tak terhad — kunci di belakang pengesahan pentadbir.
router.post('/earn', adminAuth, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.earn)(c);
});

router.post('/redeem', adminAuth, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.redeem)(c);
});

export default router;
