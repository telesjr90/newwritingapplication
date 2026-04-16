import { Request, Response, NextFunction } from 'express';
import { AuditLogger } from '../../../middleware/security/auditLogger';
import { monitoring } from '../../../services/monitoring';

jest.mock('../../../services/monitoring');

describe('AuditLogger', () => {
  let auditLogger: AuditLogger;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let responseJsonSpy: jest.SpyInstance;

  beforeEach(() => {
    auditLogger = new AuditLogger({
      excludePaths: ['/health'],
      maskFields: ['password'],
      logRequestBody: true,
      logResponseBody: true
    });

    mockReq = {
      user: { id: 'user123' },
      ip: '127.0.0.1',
      method: 'POST',
      path: '/api/test',
      body: { username: 'test', password: 'secret' },
      get: jest.fn().mockImplementation((header: string) => {
        if (header === 'user-agent') return 'test-agent';
        if (header === 'referrer') return 'test-referrer';
        return null;
      }),
      connection: { remoteAddress: '127.0.0.1' }
    };

    mockRes = {
      statusCode: 200,
      json: jest.fn(),
      on: jest.fn().mockImplementation((event, cb) => {
        if (event === 'finish') cb();
        return mockRes;
      }),
      locals: {}
    };

    mockNext = jest.fn();
    responseJsonSpy = jest.spyOn(mockRes, 'json');
  });

  afterEach(() => {
    jest.clearAllMocks();
    responseJsonSpy.mockRestore();
  });

  it('logs successful requests', () => {
    const responseBody = { success: true };
    mockRes.json!(responseBody);

    auditLogger.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(monitoring.logEvent).toHaveBeenCalledWith('audit.request', expect.objectContaining({
      userId: 'user123',
      method: 'POST',
      path: '/api/test',
      statusCode: 200,
      requestBody: { username: 'test', password: '***MASKED***' },
      responseBody: { success: true }
    }));
  });

  it('skips excluded paths', () => {
    mockReq.path = '/health';
    
    auditLogger.middleware(mockReq as Request, mockRes as Response, mockNext);
    
    expect(mockNext).toHaveBeenCalled();
    expect(monitoring.logEvent).not.toHaveBeenCalled();
  });

  it('masks sensitive fields in nested objects', () => {
    mockReq.body = {
      user: {
        name: 'test',
        credentials: {
          password: 'secret'
        }
      }
    };

    auditLogger.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(monitoring.logEvent).toHaveBeenCalledWith('audit.request', expect.objectContaining({
      requestBody: {
        user: {
          name: 'test',
          credentials: {
            password: '***MASKED***'
          }
        }
      }
    }));
  });

  it('logs errors', () => {
    const error = new Error('Test error');
    mockRes.locals.error = error;
    mockRes.statusCode = 500;

    auditLogger.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(monitoring.logEvent).toHaveBeenCalledWith('audit.request', expect.objectContaining({
      statusCode: 500,
      error: 'Test error'
    }));
    expect(monitoring.logMetrics).toHaveBeenCalledWith('audit.errors', 1);
  });

  it('truncates large bodies', () => {
    const largeBody = { data: 'x'.repeat(2000) };
    mockReq.body = largeBody;

    auditLogger.middleware(mockReq as Request, mockRes as Response, mockNext);

    const logCall = (monitoring.logEvent as jest.Mock).mock.calls[0][1];
    expect(JSON.stringify(logCall.requestBody).length).toBeLessThanOrEqual(1027); // 1024 + '...'
  });
}); 