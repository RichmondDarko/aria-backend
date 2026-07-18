import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import alertsRoutes from './alerts.routes';
import watchlistRoutes from './watchlist.routes';
import journalRoutes from './journal.routes';
import calendarRoutes from './calendar.routes';
import settingsRoutes from './settings.routes';
import accountsRoutes from './accounts.routes';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/alerts', alertsRoutes);
router.use('/watchlist', watchlistRoutes);
router.use('/journal', journalRoutes);
router.use('/calendar', calendarRoutes);
router.use('/settings', settingsRoutes);
router.use('/accounts', accountsRoutes);

export default router;
