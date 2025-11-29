import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { gameProgressSchema } from '@vibe/shared';
import { progressService } from '../services/progress.service';
import { authMiddleware, type AuthVariables } from '../middleware/auth';

const progress = new Hono<{ Variables: AuthVariables }>();

// All routes require authentication
progress.use('*', authMiddleware);

// Get progress
progress.get('/', async (c) => {
  try {
    const userId = c.get('userId');
    const data = await progressService.getProgress(userId);
    
    if (!data) {
      return c.json({ error: 'No progress found' }, 404);
    }
    
    return c.json(data);
  } catch (error) {
    return c.json({ error: 'Failed to get progress' }, 500);
  }
});

// Save progress
progress.post('/', zValidator('json', gameProgressSchema), async (c) => {
  try {
    const userId = c.get('userId');
    const data = c.req.valid('json');
    const result = await progressService.saveProgress(userId, data);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save progress';
    return c.json({ error: message }, 500);
  }
});

// Prestige (reset with rewards)
progress.post('/prestige', async (c) => {
  try {
    const userId = c.get('userId');
    const result = await progressService.prestige(userId);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Prestige failed';
    return c.json({ error: message }, 500);
  }
});

export default progress;
