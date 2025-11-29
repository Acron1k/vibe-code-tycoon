const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface ApiOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    // Load tokens from localStorage
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  isAuthenticated() {
    return !!this.accessToken;
  }

  private async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, auth = false } = options;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (auth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    // Handle token refresh
    if (response.status === 401 && this.refreshToken) {
      const refreshed = await this.tryRefreshToken();
      if (refreshed) {
        // Retry original request
        headers['Authorization'] = `Bearer ${this.accessToken}`;
        const retryResponse = await fetch(`${API_URL}${endpoint}`, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
        });
        return retryResponse.json();
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  private async tryRefreshToken(): Promise<boolean> {
    if (!this.refreshToken) return false;

    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (!response.ok) {
        this.clearTokens();
        return false;
      }

      const data = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Auth
  async register(email: string, username: string, password: string) {
    const data = await this.request<{
      user: { id: string; email: string; username: string };
      accessToken: string;
      refreshToken: string;
    }>('/api/auth/register', {
      method: 'POST',
      body: { email, username, password },
    });
    this.setTokens(data.accessToken, data.refreshToken);
    return data.user;
  }

  async login(email: string, password: string) {
    const data = await this.request<{
      user: { id: string; email: string; username: string };
      accessToken: string;
      refreshToken: string;
    }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    this.setTokens(data.accessToken, data.refreshToken);
    return data.user;
  }

  async logout() {
    try {
      await this.request('/api/auth/logout', { method: 'POST', auth: true });
    } finally {
      this.clearTokens();
    }
  }

  async getMe() {
    return this.request<{ id: string; email: string; username: string }>('/api/auth/me', { auth: true });
  }

  // Progress
  async getProgress() {
    return this.request<GameProgressData>('/api/progress', { auth: true });
  }

  async saveProgress(data: Partial<GameProgressData>) {
    return this.request<GameProgressData>('/api/progress', {
      method: 'POST',
      body: data,
      auth: true,
    });
  }

  async prestige() {
    return this.request<{ legacyCodeEarned: number; totalLegacyCode: number; prestigeCount: number }>(
      '/api/progress/prestige',
      { method: 'POST', auth: true }
    );
  }

  // Leaderboard
  async getLeaderboard(limit = 100) {
    return this.request<LeaderboardEntry[]>(`/api/leaderboard?limit=${limit}`);
  }

  async getMyRank() {
    return this.request<LeaderboardEntry & { rank: number }>('/api/leaderboard/me', { auth: true });
  }
}

interface GameProgressData {
  vibeCoins: number;
  gpuCredits: number;
  legacyCode: number;
  currentLevel: number;
  totalCodeShipped: number;
  prestigeCount: number;
  upgrades: Record<string, number>;
  agents: Array<{ id: string; type: string; level: number; speed: number }>;
  unlockedZones: string[];
  totalPlayTime: number;
}

interface LeaderboardEntry {
  username: string;
  totalVibeEarned: number;
  highestLevel: number;
  totalCodeShipped: number;
  prestigeCount: number;
}

export const api = new ApiClient();
