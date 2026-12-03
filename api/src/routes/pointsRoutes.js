import { Hono } from 'hono';
import { getPrisma } from '../prisma.js';
import { PointsController } from '../controllers/pointsController.js';
import { adapt } from '../utils/honoAdapter.js';
import { adminAuth } from '../middlewares/adminAuth.js';
import { requirePermission } from '../middlewares/rolePermission.js';
import { requireCustomer } from '../middlewares/customerAuth.js';

const router = new Hono();

router.get('/balance', requireCustomer, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.getBalance)(c);
});

// Endpoint ini pernah terbuka kepada umum dan membenarkan sesiapa
// menambah point tak terhad — kunci di belakang pengesahan pentadbir
// dan hanya superadmin (staf tiada kebenaran 'points').
router.post('/earn', adminAuth, requirePermission('points', 'write'), async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.earn)(c);
});

router.post('/redeem', adminAuth, requirePermission('points', 'write'), async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new PointsController(prisma);
  return adapt(controller.redeem)(c);
});

export default router;
