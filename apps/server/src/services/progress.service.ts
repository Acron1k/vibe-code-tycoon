import { eq } from 'drizzle-orm';
import { db, gameProgress, leaderboard } from '../db';
import type { GameProgress } from '../db/schema';

export const progressService = {
  async getProgress(userId: string): Promise<GameProgress | null> {
    const progress = await db.query.gameProgress.findFirst({
      where: eq(gameProgress.userId, userId),
    });
    return progress || null;
  },

  async saveProgress(userId: string, data: Partial<GameProgress>) {
    const existing = await this.getProgress(userId);
    
    if (!existing) {
      // Create new progress
      const [progress] = await db.insert(gameProgress).values({
        userId,
        ...data,
      }).returning();
      return progress;
    }

    // Update existing progress
    const [updated] = await db.update(gameProgress)
      .set({
        ...data,
        lastSaveAt: new Date(),
      })
      .where(eq(gameProgress.userId, userId))
      .returning();

    // Update leaderboard
    await this.updateLeaderboard(userId, updated);

    return updated;
  },

  async updateLeaderboard(userId: string, progress: GameProgress) {
    await db.update(leaderboard)
      .set({
        totalVibeEarned: progress.vibeCoins,
        highestLevel: progress.currentLevel,
        totalCodeShipped: progress.totalCodeShipped,
        prestigeCount: progress.prestigeCount,
        updatedAt: new Date(),
      })
      .where(eq(leaderboard.userId, userId));
  },

  async prestige(userId: string) {
    const progress = await this.getProgress(userId);
    
    if (!progress) {
      throw new Error('No progress found');
    }

    // Calculate legacy code reward (based on total vibe earned)
    const legacyReward = Math.floor(Math.sqrt(progress.vibeCoins / 1000));

    // Reset progress but keep legacy code
    const [updated] = await db.update(gameProgress)
      .set({
        vibeCoins: 0,
        currentLevel: 1,
        totalCodeShipped: 0,
        upgrades: {},
        agents: [],
        unlockedZones: ['garage'],
        legacyCode: progress.legacyCode + legacyReward,
        prestigeCount: progress.prestigeCount + 1,
        lastSaveAt: new Date(),
      })
      .where(eq(gameProgress.userId, userId))
      .returning();

    // Update leaderboard
    await this.updateLeaderboard(userId, updated);

    return {
      legacyCodeEarned: legacyReward,
      totalLegacyCode: updated.legacyCode,
      prestigeCount: updated.prestigeCount,
    };
  },
};
