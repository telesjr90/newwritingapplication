import { Request, Response, NextFunction } from 'express';
import { SecurityHeaders } from '../../../middleware/security/securityHeaders';
import { MonitoringService } from '../../../services/monitoring';

// Create mock monitoring service
const mockMonitoring: jest.Mocked<MonitoringService> = {
  logMetrics: jest.fn(),
  logEvent: jest.fn(),
  getMetrics: jest.fn()
};

jest.mock('../../../services/monitoring', () => ({
  monitoring: mockMonitoring
}));

describe('SecurityHeaders', () => {
  let securityHeaders: SecurityHeaders;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    securityHeaders = new SecurityHeaders({
      excludePaths: ['/health'],
      contentSecurityPolicy: "default-src 'self'",
      xFrameOptions: 'DENY'
    });

    mockReq = {
      path: '/api/test',
      headers: {}
    };

    mockRes = {
      setHeader: jest.fn(),
      removeHeader: jest.fn()
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('sets security headers', () => {
    securityHeaders.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Security-Policy', "default-src 'self'");
    expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
    expect(mockRes.removeHeader).toHaveBeenCalledWith('X-Powered-By');
    expect(monitoring.logMetrics).toHaveBeenCalledWith('security_headers.applied', 1);
  });

  it('skips excluded paths', () => {
    mockReq.path = '/health';

    securityHeaders.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.setHeader).not.toHaveBeenCalled();
    expect(mockNext).toHaveBeenCalled();
  });

  it('handles errors gracefully', () => {
    const error = new Error('Test error');
    (mockRes.setHeader as jest.Mock).mockImplementation(() => {
      throw error;
    });

    securityHeaders.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(monitoring.logMetrics).toHaveBeenCalledWith('security_headers.error', 1);
    expect(monitoring.logEvent).toHaveBeenCalledWith('security_headers.error', {
      error: 'Test error',
      path: '/api/test'
    });
    expect(mockNext).toHaveBeenCalledWith(error);
  });

  it('applies production headers in production environment', () => {
    process.env.NODE_ENV = 'production';
    securityHeaders = new SecurityHeaders();

    securityHeaders.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.setHeader).toHaveBeenCalledWith(
      'Strict-Transport-Security',
      expect.stringContaining('max-age=31536000')
    );
  });

  it('allows custom header configurations', () => {
    const customConfig = {
      contentSecurityPolicy: "default-src 'self' example.com",
      xFrameOptions: 'SAMEORIGIN',
      referrerPolicy: 'no-referrer'
    };

    securityHeaders = new SecurityHeaders(customConfig);
    securityHeaders.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Security-Policy', customConfig.contentSecurityPolicy);
    expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', customConfig.xFrameOptions);
    expect(mockRes.setHeader).toHaveBeenCalledWith('Referrer-Policy', customConfig.referrerPolicy);
  });
}); 