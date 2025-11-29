import { z } from 'zod';

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
});

// Progress Schema
export const gameProgressSchema = z.object({
  vibeCoins: z.number().min(0),
  gpuCredits: z.number().min(0),
  legacyCode: z.number().min(0),
  currentLevel: z.number().min(1),
  totalCodeShipped: z.number().min(0),
  prestigeCount: z.number().min(0),
  upgrades: z.record(z.string(), z.number()),
  agents: z.array(z.object({
    id: z.string(),
    type: z.enum(['junior', 'senior', 'lead', 'architect']),
    level: z.number().min(1),
    speed: z.number().min(0),
  })),
  unlockedZones: z.array(z.string()),
  totalPlayTime: z.number().min(0),
});

// Analytics Schema
export const analyticsEventSchema = z.object({
  eventType: z.string().max(50),
  eventData: z.record(z.string(), z.unknown()).optional(),
  timestamp: z.string().datetime().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type GameProgressInput = z.infer<typeof gameProgressSchema>;
export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
