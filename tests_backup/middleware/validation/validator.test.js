"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validationMiddleware } from '../../../middleware/validation/validator';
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

describe('Validation Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;
    let mockSchema;

    beforeEach(() => {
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

        mockSchema = {
            validate: vi.fn()
        };

        vi.clearAllMocks();
    });

    it('validates request body successfully', () => {
        mockSchema.validate.mockReturnValue({ success: true });
        const middleware = validationMiddleware(mockSchema);

        middleware(mockReq, mockRes, mockNext);

        expect(mockSchema.validate).toHaveBeenCalledWith(mockReq.body);
        expect(mockNext).toHaveBeenCalled();
        expect(mockMonitoring.logEvent).not.toHaveBeenCalled();
    });

    it('handles validation failure', () => {
        const validationError = {
            success: false,
            error: {
                issues: [{ message: 'Invalid input' }]
            }
        };
        mockSchema.validate.mockReturnValue(validationError);
        const middleware = validationMiddleware(mockSchema);

        middleware(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Validation failed',
            details: validationError.error.issues
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.any(Object));
    });

    it('handles validation errors gracefully', () => {
        mockSchema.validate.mockImplementation(() => {
            throw new Error('Validation error');
        });
        const middleware = validationMiddleware(mockSchema);

        middleware(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Internal validation error'
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.any(Object));
    });

    it('validates nested objects', () => {
        const nestedSchema = z.object({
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

        const middleware = validationMiddleware(nestedSchema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalled();
    });

    it('validates arrays', () => {
        const arraySchema = z.object({
            items: z.array(z.string())
        });

        mockReq.body = {
            items: ['item1', 'item2', 'item3']
        };

        const middleware = validationMiddleware(arraySchema);
        middleware(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalled();
    });

    it('handles empty request body', () => {
        mockReq.body = {};
        const middleware = validationMiddleware(mockSchema);

        middleware(mockReq, mockRes, mockNext);

        expect(mockSchema.validate).toHaveBeenCalledWith({});
    });

    it('handles null request body', () => {
        mockReq.body = null;
        const middleware = validationMiddleware(mockSchema);

        middleware(mockReq, mockRes, mockNext);

        expect(mockSchema.validate).toHaveBeenCalledWith(null);
    });
});
