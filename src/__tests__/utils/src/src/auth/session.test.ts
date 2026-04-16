import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SessionService, SessionData } from '../../../utils/auth/session';
import { BeliefAuthenticationError } from '../../../errors/types';

describe('Session Service', () => {
  let sessionService: SessionService;
  const mockSessionData: SessionData = {
    userId: 'test-user',
    data: {
      email: 'test@example.com',
      role: 'user'
    }
  };

  beforeEach(() => {
    sessionService = new SessionService({
      expiryMs: 1000, // 1 second
      cleanupIntervalMs: 500 // 0.5 seconds
    });
  });

  afterEach(() => {
    sessionService.stopCleanup();
  });

  describe('Session Management', () => {
    it('should create and retrieve session', async () => {
      const sessionId = await sessionService.createSession(mockSessionData);
      expect(sessionId).toBeDefined();
      expect(typeof sessionId).toBe('string');

      const session = await sessionService.getSession(sessionId);
      expect(session).toBeDefined();
      expect(session?.userId).toBe(mockSessionData.userId);
      expect(session?.data).toEqual(mockSessionData.data);
      expect(session?.createdAt).toBeDefined();
      expect(session?.expiresAt).toBeDefined();
      expect(session?.lastAccessedAt).toBeDefined();
    });

    it('should return null for non-existent session', async () => {
      const session = await sessionService.getSession('non-existent');
      expect(session).toBeNull();
    });

    it('should update session data', async () => {
      const sessionId = await sessionService.createSession(mockSessionData);
      const updates = {
        data: {
          ...mockSessionData.data,
          role: 'admin'
        }
      };

      await sessionService.updateSession(sessionId, updates);
      const session = await sessionService.getSession(sessionId);
      expect(session?.data.role).toBe('admin');
    });

    it('should throw error when updating non-existent session', async () => {
      await expect(sessionService.updateSession('non-existent', {}))
        .rejects.toThrow(BeliefAuthenticationError);
    });

    it('should delete session', async () => {
      const sessionId = await sessionService.createSession(mockSessionData);
      await sessionService.deleteSession(sessionId);
      const session = await sessionService.getSession(sessionId);
      expect(session).toBeNull();
    });

    it('should handle session expiry', async () => {
      const sessionId = await sessionService.createSession(mockSessionData);
      
      // Wait for session to expire
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      const session = await sessionService.getSession(sessionId);
      expect(session).toBeNull();
    });
  });

  describe('User Sessions', () => {
    it('should track user sessions', async () => {
      const sessionId1 = await sessionService.createSession(mockSessionData);
      const sessionId2 = await sessionService.createSession(mockSessionData);

      const userSessions = await sessionService.getUserSessions(mockSessionData.userId);
      expect(userSessions).toHaveLength(2);
      expect(userSessions).toContain(sessionId1);
      expect(userSessions).toContain(sessionId2);
    });

    it('should delete all user sessions', async () => {
      await sessionService.createSession(mockSessionData);
      await sessionService.createSession(mockSessionData);

      await sessionService.deleteUserSessions(mockSessionData.userId);
      const userSessions = await sessionService.getUserSessions(mockSessionData.userId);
      expect(userSessions).toHaveLength(0);
    });

    it('should not include expired sessions in user sessions', async () => {
      await sessionService.createSession(mockSessionData);
      
      // Wait for session to expire
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      const userSessions = await sessionService.getUserSessions(mockSessionData.userId);
      expect(userSessions).toHaveLength(0);
    });
  });

  describe('Cleanup', () => {
    it('should clean up expired sessions', async () => {
      const sessionId = await sessionService.createSession(mockSessionData);
      
      // Wait for cleanup interval
      await new Promise(resolve => setTimeout(resolve, 1600));
      
      const session = await sessionService.getSession(sessionId);
      expect(session).toBeNull();
    });

    it('should stop cleanup when requested', async () => {
      sessionService.stopCleanup();
      const sessionId = await sessionService.createSession(mockSessionData);
      
      // Wait for what would have been a cleanup interval
      await new Promise(resolve => setTimeout(resolve, 1600));
      
      // Session should still exist since cleanup was stopped
      const session = await sessionService.getSession(sessionId);
      expect(session).toBeDefined();
    });
  });
}); 