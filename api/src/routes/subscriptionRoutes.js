import { Hono } from 'hono';
import { getPrisma } from '../prisma.js';
import { SubscriptionController } from '../controllers/subscriptionController.js';
import { adapt } from '../utils/honoAdapter.js';
import { requireCustomer, attachCustomer } from '../middlewares/customerAuth.js';

const router = new Hono();

router.post('/', requireCustomer, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new SubscriptionController(prisma);
  return adapt(controller.createSubscription)(c);
});

router.get('/me', attachCustomer, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new SubscriptionController(prisma);
  return adapt(controller.getMySubscriptions)(c);
});

router.post('/:id/skip', attachCustomer, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new SubscriptionController(prisma);
  return adapt(controller.skipNext)(c);
});

router.post('/:id/cancel', attachCustomer, async (c) => {
  const prisma = getPrisma(c.env);
  const controller = new SubscriptionController(prisma);
  return adapt(controller.cancel)(c);
});

// Senarai admin dipindahkan ke /api/v1/admin/subscriptions (dilindungi adminAuth).

export default router;
