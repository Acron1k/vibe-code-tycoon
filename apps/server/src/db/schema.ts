import { pgTable, uuid, varchar, integer, timestamp, jsonb, text } from 'drizzle-orm/pg-core';

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  username: varchar('username', { length: 50 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Game progress table
export const gameProgress = pgTable('game_progress', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).unique().notNull(),
  
  // Currencies
  vibeCoins: integer('vibe_coins').default(0).notNull(),
  gpuCredits: integer('gpu_credits').default(0).notNull(),
  legacyCode: integer('legacy_code').default(0).notNull(),
  
  // Progress
  currentLevel: integer('current_level').default(1).notNull(),
  totalCodeShipped: integer('total_code_shipped').default(0).notNull(),
  prestigeCount: integer('prestige_count').default(0).notNull(),
  
  // Upgrades (JSON for flexibility)
  upgrades: jsonb('upgrades').$type<Record<string, number>>().default({}).notNull(),
  
  // AI Agents
  agents: jsonb('agents').$type<AgentData[]>().default([]).notNull(),
  
  // Office zones
  unlockedZones: jsonb('unlocked_zones').$type<string[]>().default(['garage']).notNull(),
  
  // Time tracking
  totalPlayTime: integer('total_play_time').default(0).notNull(), // seconds
  lastSaveAt: timestamp('last_save_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Leaderboard table
export const leaderboard = pgTable('leaderboard', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).unique().notNull(),
  username: varchar('username', { length: 50 }).notNull(),
  
  // Metrics
  totalVibeEarned: integer('total_vibe_earned').default(0).notNull(),
  highestLevel: integer('highest_level').default(1).notNull(),
  totalCodeShipped: integer('total_code_shipped').default(0).notNull(),
  prestigeCount: integer('prestige_count').default(0).notNull(),
  
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Sessions table (for JWT refresh tokens)
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  refreshToken: text('refresh_token').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Analytics events table
export const analyticsEvents = pgTable('analytics_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  sessionId: varchar('session_id', { length: 36 }),
  
  eventType: varchar('event_type', { length: 50 }).notNull(),
  eventData: jsonb('event_data').$type<Record<string, unknown>>().default({}).notNull(),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Types
export interface AgentData {
  id: string;
  type: 'junior' | 'senior' | 'lead' | 'architect';
  level: number;
  speed: number;
}

// Type exports for use in services
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type GameProgress = typeof gameProgress.$inferSelect;
export type NewGameProgress = typeof gameProgress.$inferInsert;
export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type Session = typeof sessions.$inferSelect;
