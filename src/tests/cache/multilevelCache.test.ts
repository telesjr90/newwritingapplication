import { MultiLevelCache } from '../../cache/multilevelCache';

describe('MultiLevelCache', () => {
    let cache: MultiLevelCache;

    beforeEach(() => {
        cache = new MultiLevelCache();
    });

    afterEach(async () => {
        await cache.clear();
    });

    it('should store and retrieve values', async () => {
        const key = 'test-key';
        const value = { data: 'test-value' };

        await cache.set(key, value);
        const retrieved = await cache.get<typeof value>(key);

        expect(retrieved).toEqual(value);
    });

    it('should handle cache misses', async () => {
        const key = 'non-existent-key';
        const value = await cache.get(key);

        expect(value).toBeUndefined();
    });

    it('should delete values', async () => {
        const key = 'delete-test-key';
        const value = { data: 'delete-test-value' };

        await cache.set(key, value);
        await cache.delete(key);
        const retrieved = await cache.get(key);

        expect(retrieved).toBeUndefined();
    });

    it('should clear all values', async () => {
        const keys = ['key1', 'key2', 'key3'];
        const value = { data: 'test-value' };

        for (const key of keys) {
            await cache.set(key, value);
        }

        await cache.clear();

        for (const key of keys) {
            const retrieved = await cache.get(key);
            expect(retrieved).toBeUndefined();
        }
    });

    it('should track cache statistics', async () => {
        const key = 'stats-test-key';
        const value = { data: 'stats-test-value' };

        await cache.set(key, value);
        await cache.get(key); // Hit
        await cache.get('non-existent'); // Miss

        const stats = cache.getStats();
        const memoryStats = stats.get('memory');

        expect(memoryStats).toBeDefined();
        expect(memoryStats?.hits).toBe(1);
        expect(memoryStats?.misses).toBe(1);
        expect(memoryStats?.hitRate).toBe(0.5);
    });

    it('should respect maxAge option', async () => {
        const key = 'expiring-key';
        const value = { data: 'expiring-value' };

        await cache.set(key, value, { maxAge: 100 }); // 100ms TTL

        const immediate = await cache.get(key);
        expect(immediate).toEqual(value);

        await new Promise(resolve => setTimeout(resolve, 150)); // Wait for expiration

        const expired = await cache.get(key);
        expect(expired).toBeUndefined();
    });

    it('should handle eviction callbacks', async () => {
        const evictedKeys: string[] = [];
        const evictedValues: unknown[] = [];

        cache.onEviction('memory', (key, value) => {
            evictedKeys.push(key);
            evictedValues.push(value);
        });

        // Fill cache to trigger eviction
        for (let i = 0; i < 1000; i++) {
            const key = `key-${i}`;
            const value = { data: `value-${i}`, size: 1024 * 1024 }; // 1MB each
            await cache.set(key, value);
        }

        expect(evictedKeys.length).toBeGreaterThan(0);
        expect(evictedValues.length).toEqual(evictedKeys.length);
    });

    it('should maintain cache hierarchy', async () => {
        const key = 'hierarchy-test-key';
        const value = { data: 'hierarchy-test-value' };

        await cache.set(key, value);

        const stats = cache.getStats();
        const memoryStats = stats.get('memory');
        const persistentStats = stats.get('persistent');

        expect(memoryStats?.size).toBe(1);
        expect(persistentStats?.size).toBe(1);
    });

    it('should return correct level names', () => {
        const levels = cache.getLevelNames();
        expect(levels).toEqual(['memory', 'persistent']);
    });

    it('should handle large values', async () => {
        const key = 'large-value-key';
        const value = { data: 'x'.repeat(1024 * 1024) }; // 1MB string

        await cache.set(key, value);
        const retrieved = await cache.get<typeof value>(key);

        expect(retrieved).toEqual(value);
    });
}); 