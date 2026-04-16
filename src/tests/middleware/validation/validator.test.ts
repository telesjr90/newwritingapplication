import { Request, Response, NextFunction } from 'express';
import { Schema, ValidationError } from '../../../types/validation';
import { Validator, validateRequest } from '../../../middleware/validation/validator';
import { MonitoringService } from '../../../services/monitoring';
import { userSchema, domainAnalysisSchema, querySchema } from '../../mocks/validationSchemas';

// Create mock monitoring service
const mockMonitoring: jest.Mocked<MonitoringService> = {
  logMetrics: jest.fn(),
  logEvent: jest.fn(),
  getMetrics: jest.fn()
};

jest.mock('../../../services/monitoring', () => ({
  monitoring: mockMonitoring
}));

describe('Validator', () => {
  let validator: Validator;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let mockSchema: Schema;

  beforeEach(() => {
    validator = new Validator();
    mockReq = {
      body: {},
      query: {},
      params: {},
      path: '/test'
    };
    mockRes = {};
    mockNext = jest.fn();
    mockSchema = {
      validate: jest.fn()
    } as unknown as Schema;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('validates request data successfully', () => {
    const validatedData = { field: 'value' };
    (mockSchema.validate as jest.Mock).mockReturnValue({
      value: validatedData,
      error: null
    });

    mockReq.body = { field: 'value' };
    const middleware = validator.validate(mockSchema);
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockReq.body).toEqual(validatedData);
    expect(mockNext).toHaveBeenCalledWith();
    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('validation.success', 1);
  });

  it('handles validation errors', () => {
    const validationError = {
      details: [
        {
          path: ['field'],
          message: 'Field is required',
          type: 'any.required'
        }
      ]
    };

    (mockSchema.validate as jest.Mock).mockReturnValue({
      error: validationError
    });

    const middleware = validator.validate(mockSchema);
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        statusCode: 400,
        details: [{
          path: 'field',
          message: 'Field is required',
          type: 'any.required'
        }]
      })
    );

    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('validation.error', 1);
    expect(mockMonitoring.logEvent).toHaveBeenCalledWith(
      'validation.error',
      expect.objectContaining({
        path: '/test'
      })
    );
  });

  it('validates different request locations', () => {
    const validatedData = { id: '123' };
    (mockSchema.validate as jest.Mock).mockReturnValue({
      value: validatedData,
      error: null
    });

    mockReq.params = { id: '123' };
    const middleware = validator.validate(mockSchema, 'params');
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockReq.params).toEqual(validatedData);
    expect(mockNext).toHaveBeenCalledWith();
  });

  it('utility function creates validation middleware', () => {
    const middleware = validateRequest(mockSchema, 'query');
    expect(middleware).toBeInstanceOf(Function);

    (mockSchema.validate as jest.Mock).mockReturnValue({
      value: { q: 'test' },
      error: null
    });

    mockReq.query = { q: 'test' };
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('validates user data correctly', () => {
    const validUser = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      role: 'user'
    };

    const middleware = validateRequest(userSchema);
    mockReq.body = validUser;
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
    expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('validation.success', 1);
  });

  it('validates domain analysis data correctly', () => {
    const validDomain = {
      name: 'Test Domain',
      type: 'core',
      description: 'Test description',
      tags: ['test', 'domain'],
      metrics: {
        stability: 0.8,
        complexity: 0.5,
        coverage: 0.9
      }
    };

    const middleware = validateRequest(domainAnalysisSchema);
    mockReq.body = validDomain;
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('validates query parameters correctly', () => {
    const validQuery = {
      page: 2,
      limit: 50,
      sort: 'stability',
      order: 'desc',
      filter: {
        type: ['core', 'supporting'],
        stability: { min: 0.7, max: 1.0 }
      }
    };

    const middleware = validateRequest(querySchema, 'query');
    mockReq.query = validQuery;
    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });
}); 