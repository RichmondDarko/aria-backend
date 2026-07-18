import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { updateSettingsSchema } from '../validators/schemas';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const settings = await prisma.settings.upsert({
      where: { userId: req.userId! },
      update: {},
      create: { userId: req.userId! },
    });
    res.json({ settings });
  })
);

router.patch(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = updateSettingsSchema.parse(req.body);

    const settings = await prisma.settings.upsert({
      where: { userId: req.userId! },
      update: body,
      create: { userId: req.userId!, ...body },
    });

    res.json({ settings });
  })
);

export default router;
