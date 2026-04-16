import { BeliefAuthenticationError } from '@/utils/auth/errors/types';
import { SessionStore } from '@/utils/auth/types';

export interface SessionData {
  userId: string;
  data: Record<string, any>;
  createdAt?: number;
  expiresAt?: number;
  lastAccessedAt?: number;
}

export interface SessionConfig {
  expiryMs?: number;
  cleanupIntervalMs?: number;
}

export class SessionService {
  private sessions: Map<string, SessionData> = new Map();
  private readonly expiryMs: number;
  private readonly cleanupIntervalMs: number;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: SessionConfig = {}) {
    this.expiryMs = config.expiryMs || 24 * 60 * 60 * 1000; // 24 hours
    this.cleanupIntervalMs = config.cleanupIntervalMs || 60 * 60 * 1000; // 1 hour
    this.startCleanup();
  }

  public async createSession(data: SessionData): Promise<string> {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    
    this.sessions.set(sessionId, {
      ...data,
      createdAt: now,
      expiresAt: now + this.expiryMs,
      lastAccessedAt: now,
    });

    return sessionId;
  }

  public async getSession(sessionId: string): Promise<SessionData | null> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return null;
    }

    if (this.isExpired(session)) {
      await this.deleteSession(sessionId);
      return null;
    }

    const now = Date.now();
    session.lastAccessedAt = now;
    return session;
  }

  public async updateSession(
    sessionId: string,
    updates: Partial<SessionData>
  ): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new BeliefAuthenticationError('Session not found');
    }

    this.sessions.set(sessionId, {
      ...session,
      ...updates,
      lastAccessedAt: Date.now(),
    });
  }

  public async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  public async getUserSessions(userId: string): Promise<string[]> {
    const userSessions: string[] = [];
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.userId === userId && !this.isExpired(session)) {
        userSessions.push(sessionId);
      }
    }
    return userSessions;
  }

  public async deleteUserSessions(userId: string): Promise<void> {
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        await this.deleteSession(sessionId);
      }
    }
  }

  private isExpired(session: SessionData): boolean {
    return session.expiresAt ? session.expiresAt < Date.now() : false;
  }

  private startCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [sessionId, session] of this.sessions.entries()) {
        if (this.isExpired(session)) {
          this.sessions.delete(sessionId);
        }
      }
    }, this.cleanupIntervalMs);
  }

  public stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

export class InMemorySessionStore implements SessionStore {
    private sessions: Map<string, any>;

    constructor() {
        this.sessions = new Map();
    }

    async get(sessionId: string): Promise<any> {
        return this.sessions.get(sessionId);
    }

    async set(sessionId: string, data: any, ttl?: number): Promise<void> {
        this.sessions.set(sessionId, data);
        if (ttl) {
            setTimeout(() => {
                this.sessions.delete(sessionId);
            }, ttl * 1000);
        }
    }

    async delete(sessionId: string): Promise<void> {
        this.sessions.delete(sessionId);
    }
} 
