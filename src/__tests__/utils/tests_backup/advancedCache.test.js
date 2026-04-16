"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AdvancedCache } from '../../utils/AdvancedCache';

describe('Advanced Cache', () => {
    let cache;

    beforeEach(() => {
        cache = new AdvancedCache({
            maxSize: 100,
            ttl: 1000,
            updateInterval: 100
        });
    });

    afterEach(() => {
        cache.clear();
    });

    it('should handle basic cache operations', async () => {
        await cache.set('key1', 'value1');
        const value = await cache.get('key1');
        expect(value).toBe('value1');
    });

    it('should handle cache misses', async () => {
        const value = await cache.get('nonexistent');
        expect(value).toBeNull();
    });

    it('should respect TTL', async () => {
        await cache.set('key1', 'value1', 100); // 100ms TTL
        expect(await cache.get('key1')).toBe('value1');

        await new Promise(resolve => setTimeout(resolve, 150));
        expect(await cache.get('key1')).toBeNull();
    });

    it('should handle concurrent operations', async () => {
        const mockFetch = vi.fn()
            .mockImplementation(() => new Promise(resolve => setTimeout(() => resolve('value'), 100)));

        const promises = [];
        for (let i = 0; i < 3; i++) {
            promises.push(cache.getOrFetch(`key${i}`, mockFetch));
        }

        const results = await Promise.all(promises);
        expect(results).toEqual(['value', 'value', 'value']);
        expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it('should handle cache updates', async () => {
        await cache.set('key1', 'value1');
        await cache.set('key1', 'value2');
        expect(await cache.get('key1')).toBe('value2');
    });

    it('should respect max size', async () => {
        const cache = new AdvancedCache({ maxSize: 2 });

        await cache.set('key1', 'value1');
        await cache.set('key2', 'value2');
        await cache.set('key3', 'value3');

        expect(await cache.get('key1')).toBeNull();
        expect(await cache.get('key2')).toBe('value2');
        expect(await cache.get('key3')).toBe('value3');
    });
});
