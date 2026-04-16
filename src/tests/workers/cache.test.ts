import { ResultCache } from '../../workers/cache';
import type { ProcessingResult } from '../../types/worker';

describe('ResultCache', () => {
    let cache: ResultCache;
    let mockResult: ProcessingResult;

    beforeEach(() => {
        cache = new ResultCache();
        mockResult = {
            text: 'Test text',
            analysis: {
                characters: [{
                    name: 'Character 1',
                    occurrences: ['occurrence 1'],
                    type: 'main'
                }],
                themes: [{
                    name: 'Theme 1',
                    strength: 0.8,
                    references: ['ref 1']
                }],
                relationships: new Map([['char1-char2', { type: 'friend' }]])
            },
            metadata: {
                chunkIndex: 0,
                processedLength: 100,
                processingTime: 50
            }
        };
    });

    afterEach(() => {
        cache.clear();
    });

    it('should store and retrieve values', () => {
        const key = 'test-key';
        cache.set(key, mockResult);
        
        const retrieved = cache.get(key);
        expect(retrieved).toEqual(mockResult);
    });

    it('should handle cache misses', () => {
        const result = cache.get('non-existent-key');
        expect(result).toBeUndefined();
    });

    it('should handle cache deletion', () => {
        const key = 'test-key';
        cache.set(key, mockResult);
        expect(cache.has(key)).toBe(true);
        
        cache.delete(key);
        expect(cache.has(key)).toBe(false);
        expect(cache.get(key)).toBeUndefined();
    });

    it('should clear all entries', () => {
        cache.set('key1', mockResult);
        cache.set('key2', mockResult);
        
        cache.clear();
        expect(cache.get('key1')).toBeUndefined();
        expect(cache.get('key2')).toBeUndefined();
    });

    it('should provide accurate stats', () => {
        cache.set('key1', mockResult);
        cache.set('key2', mockResult);
        
        // Get one key to affect hit rate
        cache.get('key1');
        cache.get('non-existent');
        
        const stats = cache.getStats();
        expect(stats.itemCount).toBe(2);
        expect(stats.size).toBeGreaterThan(0);
        expect(stats.hitRate).toBe(0.5); // 1 hit, 1 miss
    });

    it('should respect maxSize option', () => {
        const smallCache = new ResultCache({ maxSize: 1024 }); // 1KB max
        const largeResult: ProcessingResult = {
            ...mockResult,
            text: 'x'.repeat(1024) // Create a result larger than cache size
        };

        smallCache.set('key1', largeResult);
        smallCache.set('key2', largeResult);

        // Due to size limit, older entries should be evicted
        expect(smallCache.getStats().itemCount).toBeLessThan(2);
    });

    it('should handle invalid JSON in size calculation', () => {
        const circularRef: any = { ref: null };
        circularRef.ref = circularRef;

        const invalidResult: ProcessingResult = {
            ...mockResult,
            analysis: {
                ...mockResult.analysis,
                relationships: circularRef
            }
        };

        // Should not throw when calculating size of circular reference
        expect(() => cache.set('key', invalidResult)).not.toThrow();
    });
}); 