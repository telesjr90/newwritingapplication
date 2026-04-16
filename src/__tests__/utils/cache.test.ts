import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Cache } from '../core/cache';

describe('Cache', () => {
    let cache: Cache<string>;
    
    beforeEach(() => {
        vi.useFakeTimers();
        cache = new Cache<string>({ maxSize: 3, maxAge: 1000 }); // 1 second TTL for testing
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('basic operations', () => {
        it('stores and retrieves values', () => {
            cache.set('key1', 'value1');
            expect(cache.get('key1')).toBe('value1');
        });

        it('returns undefined for non-existent keys', () => {
            expect(cache.get('nonexistent')).toBeNull();
        });

        it('correctly reports size', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            expect(cache['currentSize']).toBe(24); // "value1" and "value2" as JSON strings
        });

        it('correctly checks existence of keys', () => {
            cache.set('key1', 'value1');
            expect(cache.get('key1')).not.toBeNull();
            expect(cache.get('key2')).toBeNull();
        });
    });

    describe('expiration', () => {
        it('expires entries after TTL', async () => {
            cache.set('key1', 'value1');
            vi.advanceTimersByTime(1100); // Move past TTL
            expect(cache.get('key1')).toBeNull();
        });

        it('removes expired entries during cleanup', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            vi.advanceTimersByTime(1100); // Move past TTL
            cache.set('key3', 'value3'); // Trigger cleanup
            expect(cache.get('key1')).toBeNull();
            expect(cache.get('key2')).toBeNull();
            expect(cache.get('key3')).toBe('value3');
        });
    });

    describe('size limits', () => {
        it('respects max size limit', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.set('key3', 'value3');
            cache.set('key4', 'value4'); // Should evict oldest entry
            expect(cache.get('key1')).toBeNull();
            expect(cache.get('key4')).toBe('value4');
        });

        it('removes oldest entry when at capacity', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.set('key3', 'value3');
            expect(cache.get('key1')).toBe('value1');
            cache.set('key4', 'value4');
            expect(cache.get('key1')).toBeNull(); // Oldest entry should be removed
        });
    });

    describe('clear operations', () => {
        it('clears all entries', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.clear();
            expect(cache.get('key1')).toBeNull();
            expect(cache.get('key2')).toBeNull();
            expect(cache['currentSize']).toBe(0);
        });

        it('deletes specific entries', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache['delete']('key1');
            expect(cache.get('key1')).toBeNull();
            expect(cache.get('key2')).toBe('value2');
        });
    });
}); 