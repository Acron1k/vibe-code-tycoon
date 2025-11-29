import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export type AuthVariables = {
  userId: string;
  email: string;
};

export async function authMiddleware(c: Context<{ Variables: AuthVariables }>, next: Next) {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: No token provided' }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const payload = await verify(token, JWT_SECRET) as { userId: string; email: string; exp: number };
    
    // Check if token is expired
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return c.json({ error: 'Unauthorized: Token expired' }, 401);
    }
    
    // Set user info in context
    c.set('userId', payload.userId);
    c.set('email', payload.email);
    
    await next();
  } catch {
    return c.json({ error: 'Unauthorized: Invalid token' }, 401);
  }
}

export { JWT_SECRET };
