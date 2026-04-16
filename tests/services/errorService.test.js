"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnalysisError, errorService } from '../../services/errorService';
import { logger } from '../../utils/logger';

vi.mock('../../utils/logger', () => ({
    logger: {
        error: vi.fn()
    }
}));

describe('ErrorService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('AnalysisError', () => {
        it('creates error with default severity', () => {
            const error = new AnalysisError('Test error');
            expect(error.details.severity).toBe('medium');
            expect(error.details.timestamp).toBeInstanceOf(Date);
        });

        it('accepts custom details', () => {
            const error = new AnalysisError('Test error', {
                severity: 'high',
                code: 'TEST_001',
                component: 'TestComponent'
            });
            expect(error.details.severity).toBe('high');
            expect(error.details.code).toBe('TEST_001');
            expect(error.details.component).toBe('TestComponent');
        });
    });

    describe('logError', () => {
        it('logs regular Error with default severity', () => {
            const error = new Error('Test error');
            errorService.logError(error);
            expect(logger.error).toHaveBeenCalledWith('Analysis Error:', expect.objectContaining({
                message: 'Test error',
                severity: 'medium'
            }));
        });

        it('logs AnalysisError with details', () => {
            const error = new AnalysisError('Test error', {
                severity: 'high',
                code: 'TEST_001'
            });
            errorService.logError(error);
            expect(logger.error).toHaveBeenCalledWith('Analysis Error:', expect.objectContaining({
                message: 'Test error',
                severity: 'high',
                code: 'TEST_001'
            }));
        });

        it('includes context when provided', () => {
            const error = new Error('Test error');
            const context = { userId: '123', action: 'test' };
            errorService.logError(error, context);
            expect(logger.error).toHaveBeenCalledWith('Analysis Error:', expect.objectContaining({
                context
            }));
        });
    });

    describe('reportUserFeedback', () => {
        it('updates error details and logs', async () => {
            const error = new AnalysisError('Test error');
            await errorService.reportUserFeedback(error, 'User feedback');
            expect(error.details.userFeedback).toBe('User feedback');
            expect(logger.error).toHaveBeenCalled();
        });
    });

    describe('categorizeError', () => {
        it('categorizes network errors as high', () => {
            const error = new Error('Network connection failed');
            expect(errorService.categorizeError(error)).toBe('high');
        });

        it('categorizes timeout errors as medium', () => {
            const error = new Error('Operation timeout');
            expect(errorService.categorizeError(error)).toBe('medium');
        });

        it('categorizes validation errors as low', () => {
            const error = new Error('Validation failed');
            expect(errorService.categorizeError(error)).toBe('low');
        });

        it('defaults to medium severity', () => {
            const error = new Error('Unknown error');
            expect(errorService.categorizeError(error)).toBe('medium');
        });
    });
});
