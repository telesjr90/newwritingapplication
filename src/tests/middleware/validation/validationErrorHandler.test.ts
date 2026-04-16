import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'joi';
import { validationErrorHandler, createValidationError } from '../../../middleware/validation/validationErrorHandler';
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

describe('ValidationErrorHandler', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      path: '/test',
      method: 'POST'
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

  it('handles validation errors correctly', () => {
    const error = createValidationError('Validation failed', [
      {
        path: ['user', 'name'],
        message: 'Name is required',
        type: 'any.required'
      }
    ]);

    validationErrorHandler(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: 'Validation Error',
      details: [{
        field: 'user.name',
        message: 'Name is required',
        type: 'any.required'
      }]
    });

    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('validation.error', 1);
    expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation.error', {
      path: '/test',
      method: 'POST',
      details: [{
        field: 'user.name',
        message: 'Name is required',
        type: 'any.required'
      }]
    });
  });

  it('passes non-validation errors to next middleware', () => {
    const error = new Error('Some other error');
    validationErrorHandler(error, mockReq as Request, mockRes as Response, mockNext);
    expect(mockNext).toHaveBeenCalledWith(error);
  });
}); 