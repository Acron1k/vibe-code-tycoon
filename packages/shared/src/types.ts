// Game State Types
export interface GameProgress {
  vibeCoins: number;
  gpuCredits: number;
  legacyCode: number;
  currentLevel: number;
  totalCodeShipped: number;
  prestigeCount: number;
  upgrades: Record<string, number>;
  agents: AgentData[];
  unlockedZones: string[];
  totalPlayTime: number;
}

export interface AgentData {
  id: string;
  type: AgentType;
  level: number;
  speed: number;
}

export type AgentType = 'junior' | 'senior' | 'lead' | 'architect';

// API Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
}
