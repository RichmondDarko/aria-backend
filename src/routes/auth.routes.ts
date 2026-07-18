import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiters';
import { signupSchema, loginSchema, changePasswordSchema } from '../validators/schemas';
import { BadRequest, Conflict, Unauthorized, NotFound } from '../utils/httpError';

const router = Router();

function toPublicUser(user: { id: string; email: string; displayName: string | null; timezone: string; createdAt: Date }) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    timezone: user.timezone,
    createdAt: user.createdAt,
  };
}

router.post(
  '/signup',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const body = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      throw Conflict('An account with this email already exists');
    }

    const passwordHash = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        displayName: body.displayName,
        settings: { create: {} }, // default settings row
      },
    });

    const token = signToken({ sub: user.id, email: user.email });

    res.status(201).json({ token, user: toPublicUser(user) });
  })
);

router.post(
  '/login',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      throw Unauthorized('Invalid email or password');
    }

    const valid = await comparePassword(body.password, user.passwordHash);
    if (!valid) {
      throw Unauthorized('Invalid email or password');
    }

    const token = signToken({ sub: user.id, email: user.email });

    res.json({ token, user: toPublicUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw NotFound('User not found');
    res.json({ user: toPublicUser(user) });
  })
);

router.post(
  '/change-password',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = changePasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw NotFound('User not found');

    const valid = await comparePassword(body.currentPassword, user.passwordHash);
    if (!valid) throw BadRequest('Current password is incorrect');

    const passwordHash = await hashPassword(body.newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

    res.json({ ok: true });
  })
);

export default router;
