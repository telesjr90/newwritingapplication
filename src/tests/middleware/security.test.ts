import { Request, Response, NextFunction } from 'express';
import { csrfProtection, rateLimit, securityHeaders, validateInput, requirePermission } from '../../middleware/security';
import { security } from '../../services/security';
import { monitoring } from '../../services/monitoring';
import { z } from 'zod';

// Mock dependencies
jest.mock('../../services/security');
jest.mock('../../services/monitoring');

describe('Security Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockReq = {
      headers: {},
      body: {},
      path: '/test',
      method: 'POST',
      user: { id: 'test-user' }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      setHeader: jest.fn()
    };
    nextFunction = jest.fn();
    jest.clearAllMocks();
  });

  describe('CSRF Protection', () => {
    it('allows requests with valid CSRF token', () => {
      mockReq.headers = { 'x-csrf-token': 'valid-token' };
      (security.validateCsrfToken as jest.Mock).mockReturnValue(true);

      csrfProtection(mockReq as Request, mockRes as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('blocks requests with invalid CSRF token', () => {
      mockReq.headers = { 'x-csrf-token': 'invalid-token' };
      (security.validateCsrfToken as jest.Mock).mockReturnValue(false);

      csrfProtection(mockReq as Request, mockRes as Response, nextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid CSRF token' });
      expect(monitoring.logEvent).toHaveBeenCalledWith('security_csrf_rejected', expect.any(Object));
    });
  });

  describe('Rate Limiting', () => {
    it('allows requests within rate limit', () => {
      (security.checkRateLimit as jest.Mock).mockReturnValue(true);

      rateLimit(mockReq as Request, mockRes as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('blocks requests exceeding rate limit', () => {
      (security.checkRateLimit as jest.Mock).mockReturnValue(false);

      rateLimit(mockReq as Request, mockRes as Response, nextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(429);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Too many requests' });
      expect(monitoring.logEvent).toHaveBeenCalledWith('security_rate_limit_rejected', expect.any(Object));
    });
  });

  describe('Security Headers', () => {
    it('adds security headers to response', () => {
      const mockHeaders = {
        'Content-Security-Policy': 'default-src self',
        'X-Frame-Options': 'DENY'
      };
      (security.getSecurityHeaders as jest.Mock).mockReturnValue(mockHeaders);

      securityHeaders(mockReq as Request, mockRes as Response, nextFunction);

      expect(mockRes.setHeader).toHaveBeenCalledTimes(2);
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Security-Policy', 'default-src self');
      expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('Input Validation', () => {
    const schema = z.object({
      name: z.string().min(1)
    });

    it('allows valid input', () => {
      mockReq.body = { name: 'test' };
      (security.validateInput as jest.Mock).mockReturnValue(true);

      const middleware = validateInput(schema);
      middleware(mockReq as Request, mockRes as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('blocks invalid input', () => {
      mockReq.body = { name: '' };
      (security.validateInput as jest.Mock).mockReturnValue(false);

      const middleware = validateInput(schema);
      middleware(mockReq as Request, mockRes as Response, nextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid input' });
      expect(monitoring.logEvent).toHaveBeenCalledWith('security_validation_rejected', expect.any(Object));
    });
  });

  describe('Authorization', () => {
    it('allows requests with valid permissions', () => {
      (security.checkPermission as jest.Mock).mockReturnValue(true);

      const middleware = requirePermission('test:permission');
      middleware(mockReq as Request, mockRes as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('blocks requests without required permissions', () => {
      (security.checkPermission as jest.Mock).mockReturnValue(false);

      const middleware = requirePermission('test:permission');
      middleware(mockReq as Request, mockRes as Response, nextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
      expect(monitoring.logEvent).toHaveBeenCalledWith('security_authorization_rejected', expect.any(Object));
    });
  });
}); 