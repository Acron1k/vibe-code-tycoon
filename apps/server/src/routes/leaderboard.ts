import { Hono } from 'hono';
import { leaderboardService } from '../services/leaderboard.service';
import { authMiddleware, type AuthVariables } from '../middleware/auth';

const leaderboardRoutes = new Hono<{ Variables: AuthVariables }>();

// Get top players (public)
leaderboardRoutes.get('/', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '100');
    const entries = await leaderboardService.getTop(Math.min(limit, 100));
    return c.json(entries);
  } catch (error) {
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

// Get current player's rank (requires auth)
leaderboardRoutes.get('/me', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const rank = await leaderboardService.getPlayerRank(userId);
    
    if (!rank) {
      return c.json({ error: 'Player not found in leaderboard' }, 404);
    }
    
    return c.json(rank);
  } catch (error) {
    return c.json({ error: 'Failed to get player rank' }, 500);
  }
});

// Get players around current player
leaderboardRoutes.get('/around', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const range = parseInt(c.req.query('range') || '5');
    const entries = await leaderboardService.getAroundPlayer(userId, Math.min(range, 10));
    return c.json(entries);
  } catch (error) {
    return c.json({ error: 'Failed to get nearby players' }, 500);
  }
});

export default leaderboardRoutes;
