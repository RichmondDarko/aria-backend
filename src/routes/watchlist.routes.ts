import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { createWatchlistItemSchema } from '../validators/schemas';
import { Conflict, NotFound } from '../utils/httpError';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const items = await prisma.watchlistItem.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items });
  })
);

router.post(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = createWatchlistItemSchema.parse(req.body);
    const symbol = body.symbol.trim().toUpperCase();

    const existing = await prisma.watchlistItem.findUnique({
      where: { userId_symbol: { userId: req.userId!, symbol } },
    });
    if (existing) throw Conflict(`${symbol} is already on your watchlist`);

    const item = await prisma.watchlistItem.create({
      data: { symbol, userId: req.userId! },
    });
    res.status(201).json({ item });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.watchlistItem.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Watchlist item not found');

    await prisma.watchlistItem.delete({ where: { id: existing.id } });
    res.status(204).send();
  })
);

export default router;
