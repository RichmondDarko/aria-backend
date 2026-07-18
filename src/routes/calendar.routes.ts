import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { upsertCalendarNoteSchema } from '../validators/schemas';
import { BadRequest, NotFound } from '../utils/httpError';

const router = Router();
router.use(requireAuth);

// GET /api/calendar?month=7&year=2026  -> notes within that month
router.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { month, year } = req.query;

    let where: { userId: string; date?: { gte: Date; lt: Date } } = { userId: req.userId! };

    if (month !== undefined && year !== undefined) {
      const m = Number(month);
      const y = Number(year);
      if (Number.isNaN(m) || Number.isNaN(y) || m < 1 || m > 12) {
        throw BadRequest('month must be 1-12 and year must be a number');
      }
      const start = new Date(Date.UTC(y, m - 1, 1));
      const end = new Date(Date.UTC(y, m, 1));
      where = { userId: req.userId!, date: { gte: start, lt: end } };
    }

    const notes = await prisma.calendarNote.findMany({ where, orderBy: { date: 'asc' } });
    res.json({ notes });
  })
);

// POST creates or updates the note for a given date (one note per day per user)
router.post(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = upsertCalendarNoteSchema.parse(req.body);
    const date = new Date(body.date);

    const note = await prisma.calendarNote.upsert({
      where: { userId_date: { userId: req.userId!, date } },
      update: { note: body.note },
      create: { userId: req.userId!, date, note: body.note },
    });

    res.status(201).json({ note });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const existing = await prisma.calendarNote.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    if (!existing) throw NotFound('Calendar note not found');

    await prisma.calendarNote.delete({ where: { id: existing.id } });
    res.status(204).send();
  })
);

export default router;
