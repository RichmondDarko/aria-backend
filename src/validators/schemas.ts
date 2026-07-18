import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1).max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  timezone: z.string().min(1).max(80).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export const alertConditionEnum = z.enum([
  'PRICE_ABOVE',
  'PRICE_BELOW',
  'RSI_ABOVE',
  'RSI_BELOW',
  'BREAKOUT_ABOVE',
]);

export const createAlertSchema = z.object({
  symbol: z.string().min(1).max(20),
  condition: alertConditionEnum,
  value: z.number().finite(),
});

export const updateAlertSchema = z.object({
  active: z.boolean().optional(),
  value: z.number().finite().optional(),
  condition: alertConditionEnum.optional(),
});

export const createWatchlistItemSchema = z.object({
  symbol: z.string().min(1).max(20),
});

export const createJournalEntrySchema = z.object({
  title: z.string().min(1).max(160),
  mood: z.string().min(1).max(40),
  notes: z.string().min(1).max(5000),
});

export const updateJournalEntrySchema = z.object({
  title: z.string().min(1).max(160).optional(),
  mood: z.string().min(1).max(40).optional(),
  notes: z.string().min(1).max(5000).optional(),
});

export const upsertCalendarNoteSchema = z.object({
  date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'date must be a valid ISO date'),
  note: z.string().min(1).max(500),
});

export const updateSettingsSchema = z.object({
  theme: z.enum(['dark', 'light']).optional(),
  compactMode: z.boolean().optional(),
  reduceMotion: z.boolean().optional(),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  riskPerTradePct: z.number().min(0).max(100).nullable().optional(),
  baseCurrency: z.string().min(3).max(3).optional(),
  defaultLotSize: z.number().min(0).nullable().optional(),
  notifyPriceAlerts: z.boolean().optional(),
  notifyNews: z.boolean().optional(),
  notifyInsights: z.boolean().optional(),
  notifyWeeklySummary: z.boolean().optional(),
});

export const connectAccountParamsSchema = z.object({
  provider: z.string().min(1).max(60),
});
