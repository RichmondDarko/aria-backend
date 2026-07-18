import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { connectAccountParamsSchema } from '../validators/schemas';

const router = Router();
router.use(requireAuth);

const SUPPORTED_PROVIDERS = ['MetaTrader 4', 'MetaTrader 5', 'Interactive Brokers', 'cTrader'];

router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.connectedAccount.findMany({ where: { userId: req.userId! } });
    const existingProviders = new Set(existing.map((a: { provider: string }) => a.provider));

    // Always return every supported provider so the UI has something to
    // render, even before the user has a row for it yet.
    const missing = SUPPORTED_PROVIDERS.filter((p) => !existingProviders.has(p)).map((provider) => ({
      id: null,
      provider,
      status: 'NOT_CONNECTED' as const,
      connectedAt: null,
    }));

    res.json({ accounts: [...existing, ...missing] });
  })
);

// Real broker integrations (OAuth handshakes, API key exchange, etc.) are
// not implemented yet. This endpoint intentionally does not fabricate a
// successful connection — it records honest intent and leaves status as
// PENDING until a real integration is wired up.
router.post(
  '/:provider/connect',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { provider } = connectAccountParamsSchema.parse(req.params);

    if (!SUPPORTED_PROVIDERS.includes(provider)) {
      return res.status(400).json({ error: `Unsupported provider: ${provider}` });
    }

    const account = await prisma.connectedAccount.upsert({
      where: { userId_provider: { userId: req.userId!, provider } },
      update: { status: 'PENDING' },
      create: { userId: req.userId!, provider, status: 'PENDING' },
    });

    res.status(202).json({
      account,
      message: `${provider} integration is not implemented yet. Your request has been recorded as pending.`,
    });
  })
);

router.post(
  '/:provider/disconnect',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { provider } = connectAccountParamsSchema.parse(req.params);

    await prisma.connectedAccount.updateMany({
      where: { userId: req.userId!, provider },
      data: { status: 'NOT_CONNECTED', connectedAt: null },
    });

    res.json({ ok: true });
  })
);

export default router;
