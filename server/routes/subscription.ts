import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { db } from '../db/connection.js';
import { subscriptions } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export function createSubscriptionRoutes() {
  const router = Router();

  router.get(
    '/',
    requireAuth,
    asyncHandler(async (req, res) => {
      const userId = req.user!.userId;
      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.user_id, userId))
        .limit(1);

      if (!subscription) {
        return res.json({ subscription: null });
      }

      res.json({ subscription });
    })
  );

  router.post(
    '/cancel',
    requireAuth,
    asyncHandler(async (req, res) => {
      const userId = req.user!.userId;
      await db
        .update(subscriptions)
        .set({ status: 'canceled' })
        .where(eq(subscriptions.user_id, userId));

      res.json({ success: true, message: 'Subscription canceled successfully' });
    })
  );

  return router;
}
