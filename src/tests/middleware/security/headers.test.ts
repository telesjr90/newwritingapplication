import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SecurityHeadersMiddleware } from '../../../middleware/security/headers';
import type { Request, Response, NextFunction } from 'express';

describe('Security Headers Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      setHeader: vi.fn(),
      removeHeader: vi.fn()
    };
    mockNext = vi.fn((err?: any) => {}) as NextFunction;
  });

  describe('Default Configuration', () => {
    it('should apply default security headers', () => {
      const middleware = new SecurityHeadersMiddleware();
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('X-XSS-Protection', '1; mode=block');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Referrer-Policy', 'strict-origin-when-cross-origin');
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Custom Configuration', () => {
    it('should apply custom CSP directives', () => {
      const middleware = new SecurityHeadersMiddleware({
        contentSecurityPolicy: {
          directives: {
            'default-src': ["'self'"],
            'script-src': ["'self'", "'unsafe-inline'"],
            'style-src': ["'self'", "'unsafe-inline'"],
            'img-src': ["'self'", 'data:', 'https:']
          }
        }
      });

      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:"
      );
    });

    it('should apply custom HSTS configuration', () => {
      const middleware = new SecurityHeadersMiddleware({
        hstsMaxAge: 31536000,
        hstsIncludeSubDomains: true,
        hstsPreload: true
      });

      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains; preload'
      );
    });

    it('should apply custom Permissions-Policy', () => {
      const middleware = new SecurityHeadersMiddleware({
        permissionsPolicy: {
          'camera': ["'none'"],
          'microphone': ["'none'"],
          'geolocation': ["'self'"]
        }
      });

      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Permissions-Policy',
        "camera='none' microphone='none' geolocation='self'"
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle errors when setting headers', () => {
      const middleware = new SecurityHeadersMiddleware();
      mockResponse.setHeader = vi.fn().mockImplementation(() => {
        throw new Error('Header error');
      });

      expect(() => {
        middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);
      }).toThrow('Header error');
    });
  });
}); 