import { desc, eq } from 'drizzle-orm';
import { db, leaderboard } from '../db';

export const leaderboardService = {
  async getTop(limit = 100) {
    const entries = await db.query.leaderboard.findMany({
      orderBy: [desc(leaderboard.totalVibeEarned)],
      limit,
    });

    return entries.map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      totalVibeEarned: entry.totalVibeEarned,
      highestLevel: entry.highestLevel,
      totalCodeShipped: entry.totalCodeShipped,
      prestigeCount: entry.prestigeCount,
    }));
  },

  async getPlayerRank(userId: string) {
    // Get player's entry
    const playerEntry = await db.query.leaderboard.findFirst({
      where: eq(leaderboard.userId, userId),
    });

    if (!playerEntry) {
      return null;
    }

    // Count players with higher score
    const higherCount = await db.query.leaderboard.findMany({
      where: (lb, { gt }) => gt(lb.totalVibeEarned, playerEntry.totalVibeEarned),
    });

    const rank = higherCount.length + 1;

    return {
      rank,
      username: playerEntry.username,
      totalVibeEarned: playerEntry.totalVibeEarned,
      highestLevel: playerEntry.highestLevel,
      totalCodeShipped: playerEntry.totalCodeShipped,
      prestigeCount: playerEntry.prestigeCount,
    };
  },

  async getAroundPlayer(userId: string, range = 5) {
    const playerRank = await this.getPlayerRank(userId);
    
    if (!playerRank) {
      return { above: [], player: null, below: [] };
    }

    const allEntries = await db.query.leaderboard.findMany({
      orderBy: [desc(leaderboard.totalVibeEarned)],
    });

    const playerIndex = playerRank.rank - 1;
    const startIndex = Math.max(0, playerIndex - range);
    const endIndex = Math.min(allEntries.length, playerIndex + range + 1);

    const entries = allEntries.slice(startIndex, endIndex).map((entry, i) => ({
      rank: startIndex + i + 1,
      username: entry.username,
      totalVibeEarned: entry.totalVibeEarned,
      highestLevel: entry.highestLevel,
      isCurrentPlayer: entry.userId === userId,
    }));

    return entries;
  },
};
