import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { createAlertSchema, updateAlertSchema } from '../validators/schemas';
import { NotFound } from '../utils/httpError';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const alerts = await prisma.alert.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ alerts });
  })
);

router.post(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = createAlertSchema.parse(req.body);
    const alert = await prisma.alert.create({
      data: { ...body, userId: req.userId! },
    });
    res.status(201).json({ alert });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = updateAlertSchema.parse(req.body);
    const existing = await prisma.alert.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Alert not found');

    const alert = await prisma.alert.update({
      where: { id: existing.id },
      data: body,
    });
    res.json({ alert });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.alert.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Alert not found');

    await prisma.alert.delete({ where: { id: existing.id } });
    res.status(204).send();
  })
);

export default router;
