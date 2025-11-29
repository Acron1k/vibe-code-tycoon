import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { loginSchema, registerSchema } from '@vibe/shared';
import { authService } from '../services/auth.service';
import { authMiddleware, type AuthVariables } from '../middleware/auth';

const auth = new Hono<{ Variables: AuthVariables }>();

// Register
auth.post('/register', zValidator('json', registerSchema), async (c) => {
  try {
    const { email, username, password } = c.req.valid('json');
    const result = await authService.register(email, username, password);
    return c.json(result, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return c.json({ error: message }, 400);
  }
});

// Login
auth.post('/login', zValidator('json', loginSchema), async (c) => {
  try {
    const { email, password } = c.req.valid('json');
    const result = await authService.login(email, password);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    return c.json({ error: message }, 401);
  }
});

// Refresh token
auth.post('/refresh', async (c) => {
  try {
    const { refreshToken } = await c.req.json();
    if (!refreshToken) {
      return c.json({ error: 'Refresh token required' }, 400);
    }
    const result = await authService.refresh(refreshToken);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Token refresh failed';
    return c.json({ error: message }, 401);
  }
});

// Logout
auth.post('/logout', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    await authService.logout(userId);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: 'Logout failed' }, 500);
  }
});

// Get current user
auth.get('/me', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = await authService.getUser(userId);
    return c.json(user);
  } catch (error) {
    return c.json({ error: 'User not found' }, 404);
  }
});

export default auth;
