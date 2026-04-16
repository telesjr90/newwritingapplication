import {
  BeliefSystemError,
  BeliefValidationError,
  BeliefRateLimitError,
  BeliefAuthenticationError,
  BeliefAuthorizationError,
  BeliefSecurityError,
  BeliefSanitizationError,
  BeliefSessionError,
  BeliefTokenError,
} from '../../errors/types';

describe('Error Types', () => {
  describe('BeliefSystemError', () => {
    it('should create a system error with correct properties', () => {
      const error = new BeliefSystemError('System error', 'TEST_ERROR', { foo: 'bar' });
      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('BeliefSystemError');
      expect(error.message).toBe('System error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.details).toEqual({ foo: 'bar' });
    });
  });

  describe('BeliefValidationError', () => {
    it('should create a validation error with correct properties', () => {
      const error = new BeliefValidationError('Invalid input', { field: 'email' });
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefValidationError');
      expect(error.message).toBe('Invalid input');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details).toEqual({ field: 'email' });
    });
  });

  describe('BeliefRateLimitError', () => {
    it('should create a rate limit error with correct properties', () => {
      const details = {
        retryAfter: 60,
        limit: 100,
        windowMs: 3600000,
      };
      const error = new BeliefRateLimitError('Rate limit exceeded', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefRateLimitError');
      expect(error.message).toBe('Rate limit exceeded');
      expect(error.code).toBe('RATE_LIMIT_ERROR');
      expect(error.details).toEqual(details);
    });
  });

  describe('BeliefAuthenticationError', () => {
    it('should create an authentication error with correct properties', () => {
      const error = new BeliefAuthenticationError('Invalid credentials');
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefAuthenticationError');
      expect(error.message).toBe('Invalid credentials');
      expect(error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('BeliefAuthorizationError', () => {
    it('should create an authorization error with correct properties', () => {
      const details = {
        requiredPermissions: ['admin'],
        userPermissions: ['user'],
        resource: 'settings',
      };
      const error = new BeliefAuthorizationError('Insufficient permissions', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefAuthorizationError');
      expect(error.message).toBe('Insufficient permissions');
      expect(error.code).toBe('AUTHORIZATION_ERROR');
      expect(error.details).toEqual(details);
    });
  });

  describe('BeliefSecurityError', () => {
    it('should create a security error with correct properties', () => {
      const details = {
        type: 'xss' as const,
        severity: 'high' as const,
        context: { url: '/api/data' },
      };
      const error = new BeliefSecurityError('Security violation detected', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefSecurityError');
      expect(error.message).toBe('Security violation detected');
      expect(error.code).toBe('SECURITY_ERROR');
      expect(error.details).toEqual(details);
    });
  });

  describe('BeliefSanitizationError', () => {
    it('should create a sanitization error with correct properties', () => {
      const details = {
        field: 'comment',
        value: '<script>alert("xss")</script>',
        reason: 'Contains script tags',
      };
      const error = new BeliefSanitizationError('Failed to sanitize input', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefSanitizationError');
      expect(error.message).toBe('Failed to sanitize input');
      expect(error.code).toBe('SANITIZATION_ERROR');
      expect(error.details).toEqual(details);
    });
  });

  describe('BeliefSessionError', () => {
    it('should create a session error with correct properties', () => {
      const details = {
        type: 'expired' as const,
        sessionId: '123456',
      };
      const error = new BeliefSessionError('Session expired', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefSessionError');
      expect(error.message).toBe('Session expired');
      expect(error.code).toBe('SESSION_ERROR');
      expect(error.details).toEqual(details);
    });
  });

  describe('BeliefTokenError', () => {
    it('should create a token error with correct properties', () => {
      const details = {
        type: 'expired' as const,
        tokenType: 'access' as const,
      };
      const error = new BeliefTokenError('Token expired', details);
      expect(error).toBeInstanceOf(BeliefSystemError);
      expect(error.name).toBe('BeliefTokenError');
      expect(error.message).toBe('Token expired');
      expect(error.code).toBe('TOKEN_ERROR');
      expect(error.details).toEqual(details);
    });
  });
}); 