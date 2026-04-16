"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ErrorHandlingService } from '../../services/errorHandling';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Error Handling Service Integration', () => {
    let errorService;

    beforeEach(() => {
        vi.clearAllMocks();
        errorService = new ErrorHandlingService();
    });

    it('logs and tracks errors', async () => {
        const error = new Error('Test error');
        const context = { userId: 'user123', action: 'test' };

        await errorService.handleError(error, context);

        expect(monitoring.logEvent).toHaveBeenCalledWith('error_occurred', expect.any(Object));
        expect(db.errors.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            message: error.message,
            context
        }));
    });

    it('categorizes errors correctly', async () => {
        const errors = [
            new TypeError('Type error'),
            new RangeError('Range error'),
            new Error('Generic error')
        ];

        for (const error of errors) {
            await errorService.handleError(error);
        }

        const categories = await errorService.getErrorCategories();
        expect(categories).toEqual(expect.objectContaining({
            TypeError: 1,
            RangeError: 1,
            Error: 1
        }));
    });

    it('handles error recovery', async () => {
        const error = new Error('Recoverable error');
        const recovery = {
            strategy: 'retry',
            maxAttempts: 3
        };

        const result = await errorService.attemptRecovery(error, recovery);

        expect(result.success).toBe(true);
        expect(result.attempts).toBeLessThanOrEqual(recovery.maxAttempts);
        expect(monitoring.logEvent).toHaveBeenCalledWith('error_recovery_success', expect.any(Object));
    });

    it('tracks error frequency', async () => {
        const errorType = 'ValidationError';
        const errors = Array(3).fill(null).map(() => 
            new Error('Validation failed')
        );

        for (const error of errors) {
            error.name = errorType;
            await errorService.handleError(error);
        }

        const frequency = await errorService.getErrorFrequency(errorType);
        expect(frequency).toEqual({
            count: 3,
            timespan: expect.any(Number),
            rate: expect.any(Number)
        });
    });

    it('generates error reports', async () => {
        const errors = [
            { name: 'Error1', message: 'First error', severity: 'high' },
            { name: 'Error2', message: 'Second error', severity: 'medium' },
            { name: 'Error3', message: 'Third error', severity: 'low' }
        ];

        for (const error of errors) {
            await errorService.handleError(new Error(error.message), { severity: error.severity });
        }

        const report = await errorService.generateErrorReport();
        expect(report).toEqual(expect.objectContaining({
            totalErrors: 3,
            severityBreakdown: {
                high: 1,
                medium: 1,
                low: 1
            }
        }));
    });

    it('handles error notifications', async () => {
        const criticalError = new Error('Critical system error');
        const notificationConfig = {
            channels: ['email', 'slack'],
            threshold: 'critical'
        };

        await errorService.handleError(criticalError, { severity: 'critical' });

        expect(monitoring.logEvent).toHaveBeenCalledWith('error_notification_sent', expect.objectContaining({
            channels: notificationConfig.channels
        }));
    });

    it('supports error aggregation', async () => {
        const similarErrors = Array(5).fill(null).map(() => 
            new Error('Connection timeout')
        );

        for (const error of similarErrors) {
            await errorService.handleError(error);
        }

        const aggregation = await errorService.getAggregatedErrors();
        expect(aggregation).toContainEqual(expect.objectContaining({
            message: 'Connection timeout',
            count: 5,
            firstOccurrence: expect.any(Date),
            lastOccurrence: expect.any(Date)
        }));
    });

    it('tracks error resolution status', async () => {
        const error = new Error('System issue');
        const errorId = await errorService.handleError(error);

        await errorService.markErrorResolved(errorId, {
            resolution: 'fixed',
            notes: 'Applied system patch'
        });

        const status = await errorService.getErrorStatus(errorId);
        expect(status).toEqual({
            resolved: true,
            resolution: 'fixed',
            notes: 'Applied system patch',
            resolvedAt: expect.any(Date)
        });
    });

    it('handles error context chains', async () => {
        const rootError = new Error('Root cause');
        const midError = new Error('Intermediate error');
        const topError = new Error('Top level error');

        midError.cause = rootError;
        topError.cause = midError;

        await errorService.handleError(topError);

        const errorChain = await errorService.getErrorChain(topError);
        expect(errorChain).toHaveLength(3);
        expect(errorChain.map(e => e.message)).toEqual([
            'Top level error',
            'Intermediate error',
            'Root cause'
        ]);
    });
}); 