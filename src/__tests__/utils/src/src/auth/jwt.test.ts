import { describe, it, expect, beforeEach } from 'vitest';
import { JWTService } from '../../../utils/auth/jwt';
import { BeliefAuthenticationError } from '../../../errors/types';

describe('JWTService', () => {
  let jwtService: JWTService;
  const mockPayload = {
    sub: '123',
    email: 'test@example.com',
    sessionId: 'session-123'
  };

  beforeEach(() => {
    jwtService = new JWTService({
      secret: 'test-secret',
      accessTokenExpiry: '15m',
      issuer: 'test-issuer',
      audience: 'test-audience'
    });
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', async () => {
      const token = await jwtService.generateAccessToken(mockPayload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const decoded = await jwtService.verifyToken(token);
      expect(decoded).toBeDefined();
      expect(decoded.sub).toBe(mockPayload.sub);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.sessionId).toBe(mockPayload.sessionId);
    });

    it('should throw BeliefAuthenticationError for invalid payload', async () => {
      const invalidPayload = {
        email: 'test@example.com',
        sessionId: 'session-123'
      };

      await expect(jwtService.generateAccessToken(invalidPayload as any))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('verifyToken', () => {
    it('should verify and decode a valid token', async () => {
      const token = await jwtService.generateAccessToken(mockPayload);
      const decoded = await jwtService.verifyToken(token);
      expect(decoded).toBeDefined();
      expect(decoded.sub).toBe(mockPayload.sub);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.sessionId).toBe(mockPayload.sessionId);
    });

    it('should throw BeliefAuthenticationError for expired token', async () => {
      const expiredConfig = {
        secret: 'test-secret',
        accessTokenExpiry: '0s',
        issuer: 'test-issuer',
        audience: 'test-audience'
      };
      const expiredService = new JWTService(expiredConfig);
      const token = await expiredService.generateAccessToken(mockPayload);

      // Wait for token to expire
      await new Promise(resolve => setTimeout(resolve, 1000));

      await expect(expiredService.verifyToken(token))
        .rejects.toThrow(BeliefAuthenticationError);
    });

    it('should throw BeliefAuthenticationError for invalid token', async () => {
      await expect(jwtService.verifyToken('invalid-token'))
        .rejects.toThrow(BeliefAuthenticationError);
    });

    it('should throw BeliefAuthenticationError for token with invalid payload', async () => {
      const invalidToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.qHdut1UR4-2FSAvh7U3YdeRR5r5boVqjIGQ16Ztp894';
      await expect(jwtService.verifyToken(invalidToken))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('extractTokenFromHeader', () => {
    it('should extract token from valid Authorization header', () => {
      const token = 'valid-token';
      const header = `Bearer ${token}`;
      expect(jwtService.extractTokenFromHeader(header)).toBe(token);
    });

    it('should throw BeliefAuthenticationError for missing header', () => {
      expect(() => jwtService.extractTokenFromHeader(''))
        .toThrow(BeliefAuthenticationError);
    });

    it('should throw BeliefAuthenticationError for invalid header format', () => {
      expect(() => jwtService.extractTokenFromHeader('invalid'))
        .toThrow(BeliefAuthenticationError);
      expect(() => jwtService.extractTokenFromHeader('Basic token'))
        .toThrow(BeliefAuthenticationError);
    });
  });
}); 