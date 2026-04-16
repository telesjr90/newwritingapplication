import { RequestCache } from './cache';

describe('RequestCache', () => {
    let cache: RequestCache;

    beforeEach(() => {
        cache = new RequestCache({ ttl: 1000, maxSize: 2 });
    });

    describe('Basic Operations', () => {
        it('stores and retrieves items correctly', async () => {
            cache.set('key1', 'value1');
            const result = await cache.get('key1');
            expect(result).toBe('value1');
        });

        it('returns null for non-existent keys', async () => {
            const result = await cache.get('nonexistent');
            expect(result).toBeNull();
        });
    });

    describe('TTL Functionality', () => {
        it('respects TTL for cached items', async () => {
            cache.set('key1', 'value1');
            await new Promise(resolve => setTimeout(resolve, 1100));
            const result = await cache.get('key1');
            expect(result).toBeNull();
        });

        it('keeps items within TTL', async () => {
            cache.set('key1', 'value1');
            await new Promise(resolve => setTimeout(resolve, 500));
            const result = await cache.get('key1');
            expect(result).toBe('value1');
        });
    });

    describe('Size Management', () => {
        it('respects maxSize limit', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.set('key3', 'value3');
            expect(cache.getSize()).toBe(2);
        });

        it('removes oldest items when full', async () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.set('key3', 'value3');
            const result = await cache.get('key1');
            expect(result).toBeNull();
        });
    });

    describe('Cache Management', () => {
        it('clears all items', () => {
            cache.set('key1', 'value1');
            cache.set('key2', 'value2');
            cache.clear();
            expect(cache.getSize()).toBe(0);
        });
    });
}); 