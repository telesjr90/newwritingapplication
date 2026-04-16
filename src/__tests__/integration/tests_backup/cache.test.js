"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CacheService } from '../../services/cache';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Cache Service Integration', () => {
    let cacheService;
    const testKey = 'test-key';
    const testValue = { data: 'test-value' };

    beforeEach(() => {
        vi.clearAllMocks();
        cacheService = new CacheService();
    });

    afterEach(async () => {
        await cacheService.clear();
    });

    it('stores and retrieves values', async () => {
        await cacheService.set(testKey, testValue);
        const retrieved = await cacheService.get(testKey);

        expect(retrieved).toEqual(testValue);
        expect(monitoring.logEvent).toHaveBeenCalledWith('cache_hit', expect.any(Object));
    });

    it('handles cache misses', async () => {
        const retrieved = await cacheService.get('non-existent-key');

        expect(retrieved).toBeNull();
        expect(monitoring.logEvent).toHaveBeenCalledWith('cache_miss', expect.any(Object));
    });

    it('respects TTL settings', async () => {
        await cacheService.set(testKey, testValue, { ttl: 100 });
        
        const immediate = await cacheService.get(testKey);
        expect(immediate).toEqual(testValue);

        await new Promise(resolve => setTimeout(resolve, 150));
        
        const afterExpiry = await cacheService.get(testKey);
        expect(afterExpiry).toBeNull();
    });

    it('handles cache invalidation', async () => {
        await cacheService.set(testKey, testValue);
        await cacheService.invalidate(testKey);

        const retrieved = await cacheService.get(testKey);
        expect(retrieved).toBeNull();
        expect(monitoring.logEvent).toHaveBeenCalledWith('cache_invalidated', expect.any(Object));
    });

    it('supports pattern-based invalidation', async () => {
        await cacheService.set('user:1:profile', { name: 'John' });
        await cacheService.set('user:1:settings', { theme: 'dark' });
        await cacheService.set('user:2:profile', { name: 'Jane' });

        await cacheService.invalidatePattern('user:1:*');

        expect(await cacheService.get('user:1:profile')).toBeNull();
        expect(await cacheService.get('user:1:settings')).toBeNull();
        expect(await cacheService.get('user:2:profile')).not.toBeNull();
    });

    it('handles concurrent operations', async () => {
        const operations = Array(10).fill(null).map((_, i) => 
            cacheService.set(`key-${i}`, `value-${i}`)
        );

        await Promise.all(operations);

        const results = await Promise.all(
            Array(10).fill(null).map((_, i) => 
                cacheService.get(`key-${i}`)
            )
        );

        results.forEach((value, i) => {
            expect(value).toBe(`value-${i}`);
        });
    });

    it('implements cache size limits', async () => {
        const maxItems = cacheService.getMaxItems();
        
        for (let i = 0; i < maxItems + 1; i++) {
            await cacheService.set(`key-${i}`, `value-${i}`);
        }

        const firstItem = await cacheService.get('key-0');
        expect(firstItem).toBeNull();
        expect(monitoring.logEvent).toHaveBeenCalledWith('cache_eviction', expect.any(Object));
    });

    it('supports cache statistics', async () => {
        await cacheService.set(testKey, testValue);
        await cacheService.get(testKey);
        await cacheService.get('non-existent');

        const stats = await cacheService.getStats();
        expect(stats).toEqual(expect.objectContaining({
            hits: 1,
            misses: 1,
            size: 1
        }));
    });

    it('handles cache clear operations', async () => {
        await cacheService.set('key1', 'value1');
        await cacheService.set('key2', 'value2');

        await cacheService.clear();

        expect(await cacheService.get('key1')).toBeNull();
        expect(await cacheService.get('key2')).toBeNull();
        expect(monitoring.logEvent).toHaveBeenCalledWith('cache_cleared', expect.any(Object));
    });

    it('supports cache tags', async () => {
        await cacheService.set('user:1', { id: 1 }, { tags: ['users'] });
        await cacheService.set('user:2', { id: 2 }, { tags: ['users'] });
        await cacheService.set('post:1', { id: 1 }, { tags: ['posts'] });

        await cacheService.invalidateTag('users');

        expect(await cacheService.get('user:1')).toBeNull();
        expect(await cacheService.get('user:2')).toBeNull();
        expect(await cacheService.get('post:1')).not.toBeNull();
    });
});
