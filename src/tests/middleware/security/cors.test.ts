import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CORSMiddleware } from '../../../middleware/security/cors';
import type { Request, Response, NextFunction } from 'express';

describe('CORS Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      method: 'GET',
      headers: {}
    };
    mockResponse = {
      setHeader: vi.fn(),
      status: vi.fn().mockReturnThis(),
      end: vi.fn((cb?: () => void) => mockResponse as Response)
    };
    mockNext = vi.fn((err?: any) => {}) as NextFunction;
  });

  describe('Default Configuration', () => {
    it('should apply default CORS headers', () => {
      const middleware = new CORSMiddleware();
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Origin', '*');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE');
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle preflight requests', () => {
      mockRequest.method = 'OPTIONS';
      const middleware = new CORSMiddleware();
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Origin', '*');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE');
      expect(mockResponse.end).toHaveBeenCalled();
    });
  });

  describe('Custom Configuration', () => {
    it('should apply custom allowed origins', () => {
      const middleware = new CORSMiddleware({
        allowedOrigins: ['https://example.com']
      });
      if (mockRequest.headers) {
        mockRequest.headers.origin = 'https://example.com';
      }
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Origin', 'https://example.com');
    });

    it('should block disallowed origins', () => {
      const middleware = new CORSMiddleware({
        allowedOrigins: ['https://example.com']
      });
      if (mockRequest.headers) {
        mockRequest.headers.origin = 'https://malicious.com';
      }
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).not.toHaveBeenCalledWith('Access-Control-Allow-Origin', 'https://malicious.com');
    });

    it('should apply custom allowed methods', () => {
      const middleware = new CORSMiddleware({
        allowedMethods: ['GET', 'POST']
      });
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Methods', 'GET,POST');
    });

    it('should apply custom allowed headers', () => {
      const middleware = new CORSMiddleware({
        allowedHeaders: ['Content-Type', 'Authorization']
      });
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    });

    it('should apply custom max age for preflight', () => {
      const middleware = new CORSMiddleware({
        maxAge: 3600
      });
      mockRequest.method = 'OPTIONS';
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Max-Age', '3600');
    });

    it('should handle credentials', () => {
      const middleware = new CORSMiddleware({
        allowCredentials: true
      });
      middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Credentials', 'true');
    });
  });

  describe('Error Handling', () => {
    it('should handle errors when setting headers', () => {
      const middleware = new CORSMiddleware();
      mockResponse.setHeader = vi.fn().mockImplementation(() => {
        throw new Error('Header error');
      });

      expect(() => {
        middleware.apply(mockRequest as Request, mockResponse as Response, mockNext);
      }).toThrow('Header error');
    });
  });
}); 