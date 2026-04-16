"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CacheManager } from '../../utils/CacheManager';

describe('Cache Manager', () => {
    let cache;

    beforeEach(() => {
        vi.useFakeTimers();
        cache = new CacheManager();
    });

    afterEach(() => {
        vi.useRealTimers();
        cache.clear();
    });

    it('should store and retrieve values', () => {
        cache.set('key1', 'value1');
        expect(cache.get('key1')).toBe('value1');
    });

    it('should respect TTL', () => {
        cache.set('key1', 'value1', 1000); // 1 second TTL
        expect(cache.get('key1')).toBe('value1');

        vi.advanceTimersByTime(1001); // Just over TTL
        expect(cache.get('key1')).toBeNull();
    });

    it('should handle multiple values', () => {
        cache.set('key1', 'value1');
        cache.set('key2', 'value2');

        expect(cache.get('key1')).toBe('value1');
        expect(cache.get('key2')).toBe('value2');

        vi.advanceTimersByTime(1001);
        cache.set('key3', 'value3');

        expect(cache.get('key3')).toBe('value3');
    });

    it('should handle concurrent operations', async () => {
        const promises = [];
        for (let i = 0; i < 3; i++) {
            promises.push(
                new Promise(resolve => {
                    vi.advanceTimersByTime(100);
                    cache.set(`key${i}`, `value${i}`);
                    resolve(true);
                })
            );
        }

        await Promise.all(promises);
        expect(cache.get('key0')).toBe('value0');
        expect(cache.get('key1')).toBe('value1');
        expect(cache.get('key2')).toBe('value2');
    });
});
