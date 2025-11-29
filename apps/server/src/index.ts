import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

// Routes
import auth from './routes/auth';
import progress from './routes/progress';
import leaderboardRoutes from './routes/leaderboard';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:5173'],
  credentials: true,
}));

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API info
app.get('/api', (c) => {
  return c.json({ 
    message: 'Vibe Agency Tycoon API',
    version: '0.1.0',
    endpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'POST /api/auth/refresh',
      'POST /api/auth/logout',
      'GET /api/auth/me',
      'GET /api/progress',
      'POST /api/progress',
      'POST /api/progress/prestige',
      'GET /api/leaderboard',
      'GET /api/leaderboard/me',
      'GET /api/leaderboard/around',
    ],
  });
});

// Mount routes
app.route('/api/auth', auth);
app.route('/api/progress', progress);
app.route('/api/leaderboard', leaderboardRoutes);

// Start server
const port = process.env.PORT || 3000;
console.log(`🚀 Server running on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
