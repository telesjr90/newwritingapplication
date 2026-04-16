import { Request, Response, NextFunction } from 'express';
import { ErrorHandler, AppError, createError, createBadRequestError } from '../../../middleware/error/errorHandler';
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

describe('ErrorHandler', () => {
  let errorHandler: ErrorHandler;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  const consoleErrorSpy = jest.spyOn(console, 'error');

  beforeEach(() => {
    errorHandler = new ErrorHandler();
    mockReq = {
      path: '/test',
      method: 'GET',
      headers: {
        'x-request-id': 'test-123'
      },
      user: { id: 'user-123' }
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    mockNext = jest.fn();
    process.env.NODE_ENV = 'production';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('handles operational errors correctly', () => {
    const error = createBadRequestError('Invalid input');

    errorHandler.middleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        message: 'Invalid input',
        code: 'BAD_REQUEST'
      },
      requestId: 'test-123'
    });

    expect(mockMonitoring.logEvent).toHaveBeenCalledWith(
      'error.operational',
      expect.objectContaining({
        message: 'Invalid input',
        code: 'BAD_REQUEST',
        isOperational: true
      })
    );

    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('errors.operational', 1);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('handles programming errors correctly', () => {
    const error = new Error('Unexpected error') as AppError;

    errorHandler.middleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        message: 'An unexpected error occurred. Our team has been notified.'
      },
      requestId: 'test-123'
    });

    expect(mockMonitoring.logEvent).toHaveBeenCalledWith(
      'error.programming',
      expect.objectContaining({
        message: 'Unexpected error',
        isOperational: false
      })
    );

    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('errors.programming', 1);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('includes error details in development mode', () => {
    process.env.NODE_ENV = 'development';
    const error = createError('Test error', 400, 'TEST_ERROR', { field: 'test' });

    errorHandler.middleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        message: 'Test error',
        code: 'TEST_ERROR',
        details: { field: 'test' }
      },
      requestId: 'test-123'
    });
  });

  it('creates different types of errors correctly', () => {
    const error = createError('Custom error', 418, 'IM_A_TEAPOT', { extra: 'data' });

    expect(error).toEqual(expect.objectContaining({
      message: 'Custom error',
      statusCode: 418,
      code: 'IM_A_TEAPOT',
      details: { extra: 'data' },
      isOperational: true
    }));
  });
}); 