import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { updateProfileSchema } from '../validators/schemas';
import { NotFound } from '../utils/httpError';

const router = Router();
router.use(requireAuth);

router.patch(
  '/me',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = updateProfileSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.userId! },
      data: body,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        timezone: user.timezone,
      },
    });
  })
);

router.get(
  '/me',
  asyncHandler(async (req: AuthedRequest, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw NotFound('User not found');
    res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        timezone: user.timezone,
        createdAt: user.createdAt,
      },
    });
  })
);

export default router;
