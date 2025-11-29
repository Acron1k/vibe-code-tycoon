import { eq } from 'drizzle-orm';
import { sign } from 'hono/jwt';
import { db, users, sessions, gameProgress, leaderboard } from '../db';
import { JWT_SECRET } from '../middleware/auth';

const ACCESS_TOKEN_EXPIRY = 60 * 60; // 1 hour in seconds
const REFRESH_TOKEN_EXPIRY = 60 * 60 * 24 * 7; // 7 days in seconds

// Simple password hashing (for hackathon - use bcrypt in production)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + JWT_SECRET);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

export const authService = {
  async register(email: string, username: string, password: string) {
    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const existingUsername = await db.query.users.findFirst({
      where: eq(users.username, username),
    });
    
    if (existingUsername) {
      throw new Error('Username already taken');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const [user] = await db.insert(users).values({
      email,
      username,
      passwordHash,
    }).returning();

    // Create initial game progress
    await db.insert(gameProgress).values({
      userId: user.id,
    });

    // Create leaderboard entry
    await db.insert(leaderboard).values({
      userId: user.id,
      username: user.username,
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      ...tokens,
    };
  },

  async login(email: string, password: string) {
    // Find user
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      ...tokens,
    };
  },

  async generateTokens(userId: string, email: string) {
    const now = Math.floor(Date.now() / 1000);
    
    // Access token
    const accessToken = await sign(
      {
        userId,
        email,
        exp: now + ACCESS_TOKEN_EXPIRY,
      },
      JWT_SECRET
    );

    // Refresh token
    const refreshToken = await sign(
      {
        userId,
        type: 'refresh',
        exp: now + REFRESH_TOKEN_EXPIRY,
      },
      JWT_SECRET
    );

    // Store refresh token
    await db.insert(sessions).values({
      userId,
      refreshToken,
      expiresAt: new Date((now + REFRESH_TOKEN_EXPIRY) * 1000),
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: ACCESS_TOKEN_EXPIRY,
    };
  },

  async refresh(refreshToken: string) {
    // Find session
    const session = await db.query.sessions.findFirst({
      where: eq(sessions.refreshToken, refreshToken),
    });

    if (!session || session.expiresAt < new Date()) {
      throw new Error('Invalid or expired refresh token');
    }

    // Get user
    const user = await db.query.users.findFirst({
      where: eq(users.id, session.userId),
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Delete old session
    await db.delete(sessions).where(eq(sessions.id, session.id));

    // Generate new tokens
    return this.generateTokens(user.id, user.email);
  },

  async logout(userId: string) {
    // Delete all sessions for user
    await db.delete(sessions).where(eq(sessions.userId, userId));
  },

  async getUser(userId: string) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      createdAt: user.createdAt,
    };
  },
};
