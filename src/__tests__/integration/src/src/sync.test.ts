import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { syncService } from '../../utils/sync';
import type { SyncConfig, SyncResult } from '../../types/sync';
import { 
    measureTestPerformance, 
    setupTestEnvironment
} from '../helpers/testUtils';

interface SyncTestCase {
    changes: Array<{
        id: string;
        type: 'update' | 'delete';
        data?: unknown;
    }>;
    config?: Partial<SyncConfig>;
    expectedResult: SyncResult;
    shouldThrowError?: boolean;
}

describe('Sync Integration', () => {
    setupTestEnvironment();

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('syncs single update successfully', async () => {
        const testCase: SyncTestCase = {
            changes: [{
                id: '1',
                type: 'update',
                data: { title: 'Updated Title' }
            }],
            expectedResult: {
                success: true,
                timestamp: expect.any(Number),
                changes: expect.arrayContaining([
                    expect.objectContaining({
                        id: '1',
                        type: 'update'
                    })
                ])
            }
        };

        await measureTestPerformance(async () => {
            const result = await syncService.syncChanges(testCase.changes);
            expect(result).toMatchObject(testCase.expectedResult);
        });
    });

    it('handles batch updates correctly', async () => {
        const testCase: SyncTestCase = {
            changes: [
                { id: '1', type: 'update', data: { field: 'value1' } },
                { id: '2', type: 'delete' },
                { id: '3', type: 'update', data: { field: 'value3' } }
            ],
            expectedResult: {
                success: true,
                timestamp: expect.any(Number),
                changes: expect.arrayContaining([
                    expect.objectContaining({ id: '1', type: 'update' }),
                    expect.objectContaining({ id: '2', type: 'delete' }),
                    expect.objectContaining({ id: '3', type: 'update' })
                ])
            }
        };

        await measureTestPerformance(async () => {
            const result = await syncService.syncChanges(testCase.changes);
            expect(result).toMatchObject(testCase.expectedResult);
        });
    });

    it('queues changes when offline', async () => {
        await syncService.setOffline(true);
        
        const testCase: SyncTestCase = {
            changes: [{ id: '1', type: 'update', data: { field: 'value' } }],
            expectedResult: {
                success: true,
                timestamp: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            await syncService.syncChanges(testCase.changes);
            const queuedOps = syncService.getQueuedOperations();
            expect(queuedOps).toHaveLength(1);
            expect(queuedOps[0]).toMatchObject({
                id: '1',
                type: 'update',
                data: { field: 'value' }
            });
        });

        await syncService.setOffline(false);
    });

    it('processes queue when coming online', async () => {
        await syncService.setOffline(true);
        
        const changes = [
            { id: '1', type: 'update' as const, data: { field: 'value1' } },
            { id: '2', type: 'update' as const, data: { field: 'value2' } }
        ];

        await measureTestPerformance(async () => {
            await syncService.syncChanges(changes);
            expect(syncService.getQueuedOperations()).toHaveLength(2);

            await syncService.setOffline(false);
            expect(syncService.getQueuedOperations()).toHaveLength(0);
        });
    });
}); 