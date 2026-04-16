import { Request, Response, NextFunction } from 'express';
import {
  validateLogin,
  validateRegistration,
  validateRefreshToken,
  validateResetPassword,
  validateForgotPassword,
  validateAuthHeader,
  extractAuthToken
} from '../../../middleware/validation/authValidation';
import { MonitoringService } from '../../../services/monitoring';

const mockMonitoring: jest.Mocked<MonitoringService> = {
  logMetrics: jest.fn(),
  logEvent: jest.fn(),
  getMetrics: jest.fn()
};

jest.mock('../../../services/monitoring', () => ({
  monitoring: mockMonitoring
}));

describe('Auth Validation Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
      headers: {},
      path: '/auth/test'
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateLogin', () => {
    it('validates valid login data', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'Password123!'
      };

      await validateLogin(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('rejects invalid login data', async () => {
      mockReq.body = {
        email: 'invalid-email',
        password: 'short'
      };

      await validateLogin(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'ValidationError'
        })
      );
    });
  });

  describe('validateAuthHeader', () => {
    it('validates valid auth header', async () => {
      mockReq.headers = {
        authorization: 'Bearer valid-token'
      };

      await validateAuthHeader(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('rejects missing auth header', async () => {
      await validateAuthHeader(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'ValidationError'
        })
      );
    });
  });

  describe('extractAuthToken', () => {
    it('extracts token from valid auth header', () => {
      mockReq.headers = {
        authorization: 'Bearer test-token'
      };
      mockReq.body = {};

      extractAuthToken(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.body).toEqual({
        refreshToken: 'test-token'
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('ignores invalid auth header format', () => {
      mockReq.headers = {
        authorization: 'Invalid test-token'
      };
      mockReq.body = {};

      extractAuthToken(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.body).toEqual({});
      expect(mockNext).toHaveBeenCalled();
    });

    it('handles missing auth header', () => {
      mockReq.body = {};

      extractAuthToken(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.body).toEqual({});
      expect(mockNext).toHaveBeenCalled();
    });
  });
}); 