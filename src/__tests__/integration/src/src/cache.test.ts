import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cacheService } from '../core/cache';
import type { CacheEntry } from '../../types/cache';
import { 
    measureTestPerformance, 
    setupTestEnvironment
} from '../helpers/testUtils';

interface CacheTestCase<T> {
    key: string;
    value: T;
    ttl?: number;
    expectedEntry?: CacheEntry<T>;
    shouldThrowError?: boolean;
}

describe('Cache Integration', () => {
    setupTestEnvironment();

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    it('stores and retrieves string values correctly', async () => {
        const testCase: CacheTestCase<string> = {
            key: 'test-key',
            value: 'test-value',
            expectedEntry: {
                value: 'test-value',
                timestamp: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            await cacheService.set(testCase.key, testCase.value);
            const result = await cacheService.get<string>(testCase.key);
            expect(result).toBe(testCase.value);
        });
    });

    it('handles complex objects correctly', async () => {
        const testCase: CacheTestCase<object> = {
            key: 'complex-key',
            value: {
                id: 1,
                nested: { value: true },
                array: [1, 2, 3]
            }
        };

        await measureTestPerformance(async () => {
            await cacheService.set(testCase.key, testCase.value);
            const result = await cacheService.get<object>(testCase.key);
            expect(result).toEqual(testCase.value);
        });
    });

    it('respects TTL for cached items', async () => {
        const testCase: CacheTestCase<string> = {
            key: 'ttl-key',
            value: 'ttl-value',
            ttl: 100 // 100ms TTL
        };

        await measureTestPerformance(async () => {
            await cacheService.set(testCase.key, testCase.value, testCase.ttl);
            await new Promise(resolve => setTimeout(resolve, 150)); // Wait longer than TTL
            const result = await cacheService.get<string>(testCase.key);
            expect(result).toBeNull();
        });
    });

    it('handles concurrent operations correctly', async () => {
        const operations = Array.from({ length: 5 }, (_, i) => ({
            key: `key-${i}`,
            value: `value-${i}`
        }));

        await measureTestPerformance(async () => {
            await Promise.all(operations.map(op => 
                cacheService.set(op.key, op.value)
            ));

            const results = await Promise.all(operations.map(op =>
                cacheService.get<string>(op.key)
            ));

            results.forEach((result, i) => {
                expect(result).toBe(operations[i].value);
            });
        });
    });

    it('handles cache eviction correctly', async () => {
        await measureTestPerformance(async () => {
            // Fill cache to capacity
            for (let i = 0; i < 100; i++) {
                await cacheService.set(`key-${i}`, `value-${i}`);
            }

            // Add one more item to trigger eviction
            await cacheService.set('new-key', 'new-value');

            // Check that oldest item was evicted
            const oldestResult = await cacheService.get<string>('key-0');
            expect(oldestResult).toBeNull();

            // Check that newest item exists
            const newestResult = await cacheService.get<string>('new-key');
            expect(newestResult).toBe('new-value');
        });
    });
}); 