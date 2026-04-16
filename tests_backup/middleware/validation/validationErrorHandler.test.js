"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validationErrorHandler } from '../../../middleware/validation/validationErrorHandler';
import { monitoring } from '../../../services/monitoring';

// Mock monitoring service
const mockMonitoring = {
    logMetrics: vi.fn(),
    logEvent: vi.fn(),
    getMetrics: vi.fn()
};

vi.mock('../../../services/monitoring', () => ({
    monitoring: mockMonitoring
}));

describe('Validation Error Handler', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            path: '/test',
            method: 'POST'
        };

        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };

        mockNext = vi.fn();

        vi.clearAllMocks();
    });

    it('handles validation errors', () => {
        const error = {
            name: 'ValidationError',
            message: 'Validation failed',
            details: [
                { path: ['field1'], message: 'Field1 is required' },
                { path: ['field2'], message: 'Field2 must be a number' }
            ]
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Validation failed',
            details: error.details
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.any(Object));
    });

    it('handles Zod validation errors', () => {
        const error = {
            name: 'ZodError',
            message: 'Validation failed',
            errors: [
                { path: ['field1'], message: 'Required' },
                { path: ['field2'], message: 'Invalid type' }
            ]
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Validation failed',
            details: error.errors
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.any(Object));
    });

    it('passes through non-validation errors', () => {
        const error = new Error('Internal server error');

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(error);
        expect(mockRes.status).not.toHaveBeenCalled();
        expect(mockRes.json).not.toHaveBeenCalled();
    });

    it('includes request context in error logging', () => {
        const error = {
            name: 'ValidationError',
            message: 'Validation failed',
            details: [{ path: ['field'], message: 'Invalid field' }]
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.objectContaining({
            path: '/test',
            method: 'POST'
        }));
    });

    it('handles errors with custom details format', () => {
        const error = {
            name: 'ValidationError',
            message: 'Validation failed',
            details: {
                field1: 'Field1 is required',
                field2: 'Field2 must be a number'
            }
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Validation failed',
            details: error.details
        });
    });

    it('handles errors without details', () => {
        const error = {
            name: 'ValidationError',
            message: 'Validation failed'
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Validation failed'
        });
    });

    it('includes original error message in monitoring', () => {
        const error = {
            name: 'ValidationError',
            message: 'Custom validation message',
            details: [{ path: ['field'], message: 'Invalid field' }]
        };

        validationErrorHandler(error, mockReq, mockRes, mockNext);

        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('validation_error', expect.objectContaining({
            message: 'Custom validation message'
        }));
    });
});
