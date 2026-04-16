"use strict";
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ErrorHandler, createBadRequestError, createError } from '../../../middleware/error/errorHandler';

// Create mock monitoring service
const mockMonitoring = {
    logMetrics: vi.fn(),
    logEvent: vi.fn(),
    getMetrics: vi.fn()
};

vi.mock('../../../services/monitoring', () => ({
    monitoring: mockMonitoring
}));

describe('ErrorHandler', () => {
    let errorHandler;
    let mockReq;
    let mockRes;
    let mockNext;
    const consoleErrorSpy = vi.spyOn(console, 'error');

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
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };
        mockNext = vi.fn();
        process.env.NODE_ENV = 'production';
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('handles operational errors correctly', () => {
        const error = createBadRequestError('Invalid input');
        errorHandler.middleware(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: {
                message: 'Invalid input',
                code: 'BAD_REQUEST'
            },
            requestId: 'test-123'
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('error.operational', expect.objectContaining({
            message: 'Invalid input',
            code: 'BAD_REQUEST',
            isOperational: true
        }));
        expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('errors.operational', 1);
        expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('handles programming errors correctly', () => {
        const error = new Error('Unexpected error');
        errorHandler.middleware(error, mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: {
                message: 'An unexpected error occurred. Our team has been notified.'
            },
            requestId: 'test-123'
        });
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('error.programming', expect.objectContaining({
            message: 'Unexpected error',
            isOperational: false
        }));
        expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('errors.programming', 1);
        expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('includes error details in development mode', () => {
        process.env.NODE_ENV = 'development';
        const error = createError('Test error', 400, 'TEST_ERROR', { field: 'test' });
        errorHandler.middleware(error, mockReq, mockRes, mockNext);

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
