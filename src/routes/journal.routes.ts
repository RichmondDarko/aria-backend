import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { createJournalEntrySchema, updateJournalEntrySchema } from '../validators/schemas';
import { NotFound } from '../utils/httpError';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const entries = await prisma.journalEntry.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ entries });
  })
);

router.post(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = createJournalEntrySchema.parse(req.body);
    const entry = await prisma.journalEntry.create({
      data: { ...body, userId: req.userId! },
    });
    res.status(201).json({ entry });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = updateJournalEntrySchema.parse(req.body);
    const existing = await prisma.journalEntry.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Journal entry not found');

    const entry = await prisma.journalEntry.update({
      where: { id: existing.id },
      data: body,
    });
    res.json({ entry });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.journalEntry.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Journal entry not found');

    await prisma.journalEntry.delete({ where: { id: existing.id } });
    res.status(204).send();
  })
);

export default router;
