import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RateLimitMiddleware } from '../../../middleware/security/rateLimit';
import type { Request, Response, NextFunction } from 'express';

describe('RateLimitMiddleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      ip: '127.0.0.1',
      path: '/api/test',
      method: 'GET'
    };
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
      setHeader: vi.fn(),
      getHeader: vi.fn().mockReturnValue('60')
    };
    mockNext = vi.fn((err?: any) => {}) as NextFunction;
  });

  describe('handle', () => {
    it('should allow requests within rate limit', () => {
      const middleware = new RateLimitMiddleware({
        windowMs: 60000,
        limit: 100,
        tokensPerInterval: 1,
        intervalMs: 6000
      });

      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should block requests exceeding rate limit', async () => {
      const middleware = new RateLimitMiddleware({
        windowMs: 60000,
        limit: 1,
        tokensPerInterval: 1,
        intervalMs: 6000
      });

      // First request - should pass
      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });
      expect(mockNext).toHaveBeenCalled();

      // Reset mock
      vi.clearAllMocks();

      // Second request - should be blocked
      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });
      expect(mockNext).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(429);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({
        error: 'Too many requests'
      }));
    });

    it('should handle different IPs separately', () => {
      const middleware = new RateLimitMiddleware({
        windowMs: 60000,
        limit: 1,
        tokensPerInterval: 1,
        intervalMs: 6000
      });

      // Request from first IP
      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });
      expect(mockNext).toHaveBeenCalled();

      // Reset mock
      vi.clearAllMocks();

      // Request from second IP
      const secondRequest = { 
        ...mockRequest, 
        ip: '127.0.0.2' 
      } as Request;
      middleware.handle({ req: secondRequest, res: mockResponse as Response, next: mockNext });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should reset rate limit after window expires', async () => {
      vi.useFakeTimers();
      const middleware = new RateLimitMiddleware({
        windowMs: 60000,
        limit: 1,
        tokensPerInterval: 1,
        intervalMs: 6000
      });

      // First request
      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });
      expect(mockNext).toHaveBeenCalled();

      // Reset mock
      vi.clearAllMocks();

      // Advance time past window
      vi.advanceTimersByTime(61000);

      // Second request should pass
      middleware.handle({ req: mockRequest as Request, res: mockResponse as Response, next: mockNext });
      expect(mockNext).toHaveBeenCalled();

      vi.useRealTimers();
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully', () => {
      const middleware = new RateLimitMiddleware({
        windowMs: 60000,
        limit: 100,
        tokensPerInterval: 1,
        intervalMs: 6000
      });

      const errorRequest = {
        ...mockRequest,
        ip: undefined
      } as unknown as Request;

      middleware.handle({ req: errorRequest, res: mockResponse as Response, next: mockNext });

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });
  });
}); 