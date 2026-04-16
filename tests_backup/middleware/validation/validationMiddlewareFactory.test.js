"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ValidationMiddlewareFactory } from '../../../middleware/validation/validationMiddlewareFactory';
import { monitoring } from '../../../services/monitoring';
import { z } from 'zod';

// Mock monitoring service
const mockMonitoring = {
    logMetrics: vi.fn(),
    logEvent: vi.fn(),
    getMetrics: vi.fn()
};

vi.mock('../../../services/monitoring', () => ({
    monitoring: mockMonitoring
}));

describe('ValidationMiddlewareFactory', () => {
    let factory;
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        factory = new ValidationMiddlewareFactory();
        mockReq = {
            body: {
                name: 'test',
                age: 25
            }
        };

        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };

        mockNext = vi.fn();

        vi.clearAllMocks();
    });

    it('creates validation middleware for request body', () => {
        const schema = z.object({
            name: z.string(),
            age: z.number()
        });

        const middleware = factory.create(schema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalled();
        expect(mockMonitoring.logEvent).not.toHaveBeenCalled();
    });

    it('handles validation failure', () => {
        const schema = z.object({
            name: z.string(),
            age: z.number().min(0).max(120)
        });

        mockReq.body.age = 150;

        const middleware = factory.create(schema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.any(String)
        }));
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.any(Object));
    });

    it('creates middleware with custom error handler', () => {
        const schema = z.object({
            name: z.string(),
            age: z.number()
        });

        const customErrorHandler = (error, req, res) => {
            res.status(422).json({ customError: error.message });
        };

        const middleware = factory.create(schema, { errorHandler: customErrorHandler });
        mockReq.body.age = 'invalid';
        middleware(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(422);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            customError: expect.any(String)
        }));
    });

    it('creates middleware with custom success handler', () => {
        const schema = z.object({
            name: z.string(),
            age: z.number()
        });

        const customSuccessHandler = (req, res, next) => {
            req.validatedData = req.body;
            next();
        };

        const middleware = factory.create(schema, { successHandler: customSuccessHandler });
        middleware(mockReq, mockRes, mockNext);

        expect(mockReq).toHaveProperty('validatedData');
        expect(mockNext).toHaveBeenCalled();
    });

    it('handles nested object validation', () => {
        const schema = z.object({
            user: z.object({
                name: z.string(),
                address: z.object({
                    street: z.string(),
                    city: z.string()
                })
            })
        });

        mockReq.body = {
            user: {
                name: 'John',
                address: {
                    street: '123 Main St',
                    city: 'Test City'
                }
            }
        };

        const middleware = factory.create(schema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalled();
    });

    it('handles array validation', () => {
        const schema = z.object({
            items: z.array(z.string())
        });

        mockReq.body = {
            items: ['item1', 'item2', 'item3']
        };

        const middleware = factory.create(schema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalled();
    });

    it('handles validation with transforms', () => {
        const schema = z.object({
            name: z.string().transform(val => val.toUpperCase()),
            age: z.string().transform(val => parseInt(val, 10))
        });

        mockReq.body = {
            name: 'john',
            age: '25'
        };

        const middleware = factory.create(schema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockReq.body.name).toBe('JOHN');
        expect(mockReq.body.age).toBe(25);
        expect(mockNext).toHaveBeenCalled();
    });
});
