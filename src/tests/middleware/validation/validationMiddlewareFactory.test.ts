import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationMiddlewareFactory } from '../../../middleware/validation/validationMiddlewareFactory';
import { MonitoringService } from '../../../services/monitoring';

const mockMonitoring: jest.Mocked<MonitoringService> = {
  logMetrics: jest.fn(),
  logEvent: jest.fn(),
  getMetrics: jest.fn()
};

jest.mock('../../../services/monitoring', () => ({
  monitoring: mockMonitoring
}));

describe('ValidationMiddlewareFactory', () => {
  let factory: ValidationMiddlewareFactory;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    factory = new ValidationMiddlewareFactory();
    mockReq = {
      body: {},
      query: {},
      params: {},
      headers: {},
      path: '/test'
    };
    mockRes = {};
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('body validation', () => {
    const schema = Joi.object({
      name: Joi.string().required(),
      age: Joi.number().min(0).max(120)
    });

    it('validates valid body data', async () => {
      mockReq.body = { name: 'Test', age: 25 };
      const middleware = factory.body(schema);
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('validation.success', 1);
    });

    it('handles validation errors', async () => {
      mockReq.body = { age: -1 };
      const middleware = factory.body(schema);
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'ValidationError',
          details: expect.arrayContaining([
            expect.objectContaining({
              message: expect.stringContaining('required'),
              path: ['name']
            }),
            expect.objectContaining({
              message: expect.stringContaining('must be greater than or equal to 0'),
              path: ['age']
            })
          ])
        })
      );
    });
  });

  describe('query validation', () => {
    const schema = Joi.object({
      page: Joi.number().min(1),
      limit: Joi.number().max(100)
    });

    it('validates valid query parameters', async () => {
      mockReq.query = { page: '1', limit: '20' };
      const middleware = factory.query(schema);
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
      expect(mockReq.query).toEqual({ page: 1, limit: 20 }); // Numbers coerced
    });
  });

  describe('params validation', () => {
    const schema = Joi.object({
      id: Joi.string().required()
    });

    it('validates valid route parameters', async () => {
      mockReq.params = { id: '123' };
      const middleware = factory.params(schema);
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });
  });

  describe('headers validation', () => {
    const schema = Joi.object({
      'x-api-key': Joi.string().required()
    }).unknown(true);

    it('validates required headers', async () => {
      mockReq.headers = { 'x-api-key': 'test-key' };
      const middleware = factory.headers(schema);
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith();
    });
  });

  describe('custom options', () => {
    it('respects custom validation options', async () => {
      const schema = Joi.object({
        name: Joi.string().required()
      });

      mockReq.body = { name: 'Test', extra: 'field' };
      const middleware = factory.body(schema, { stripUnknown: false });
      await middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.body).toEqual({ name: 'Test', extra: 'field' });
    });
  });
}); 