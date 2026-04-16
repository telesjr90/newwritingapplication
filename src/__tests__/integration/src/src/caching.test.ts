import { cacheService } from '@/services/cacheService';
import { cacheManager } from '@/utils/cacheManager';
import { AnalysisType, AnalysisResult } from '@/types/analysis';

describe('Analysis Caching System', () => {
  beforeEach(async () => {
    await cacheService.clear();
  });

  afterAll(async () => {
    await cacheService.clear();
    cacheManager.stopCleanupInterval();
  });

  describe('CacheService', () => {
    it('should store and retrieve analysis results', async () => {
      const text = 'Test text for analysis';
      const result: AnalysisResult = {
        type: 'structure',
        data: {
          sentences: 1,
          words: 4,
          paragraphs: 1,
        },
      };

      await cacheService.set(text, result);
      const cached = await cacheService.get(text, 'structure');

      expect(cached).toBeDefined();
      expect(cached?.type).toBe(result.type);
      expect(cached?.data).toEqual(result.data);
    });

    it('should handle cache misses gracefully', async () => {
      const text = 'Uncached text';
      const cached = await cacheService.get(text, 'vocabulary');

      expect(cached).toBeNull();
    });

    it('should update existing cache entries', async () => {
      const text = 'Text to update';
      const initial: AnalysisResult = {
        type: 'readability',
        data: { score: 80 },
      };
      const updated: AnalysisResult = {
        type: 'readability',
        data: { score: 85 },
      };

      await cacheService.set(text, initial);
      await cacheService.set(text, updated);
      const cached = await cacheService.get(text, 'readability');

      expect(cached?.data.score).toBe(85);
    });

    it('should delete specific cache entries', async () => {
      const text = 'Text to delete';
      const result: AnalysisResult = {
        type: 'character',
        data: { characters: [] },
      };

      await cacheService.set(text, result);
      const hash = (cacheService as any).generateHash(text, 'character');
      await cacheService.delete(hash, 'character');
      const cached = await cacheService.get(text, 'character');

      expect(cached).toBeNull();
    });

    it('should provide accurate cache statistics', async () => {
      const results: AnalysisResult[] = [
        { type: 'structure', data: { sentences: 1 } },
        { type: 'vocabulary', data: { words: 100 } },
        { type: 'readability', data: { score: 75 } },
      ];

      for (let i = 0; i < results.length; i++) {
        await cacheService.set(`Text ${i}`, results[i]);
      }

      const stats = await cacheService.getCacheStats();

      expect(stats.totalEntries).toBe(3);
      expect(stats.sizeBytes).toBeGreaterThan(0);
      expect(stats.oldestEntry).toBeLessThanOrEqual(Date.now());
      expect(Object.keys(stats.typeCounts).length).toBe(3);
    });
  });

  describe('CacheManager', () => {
    it('should perform maintenance operations', async () => {
      // Add some test data
      const results: AnalysisResult[] = Array(5).fill(null).map((_, i) => ({
        type: 'structure' as AnalysisType,
        data: { test: i },
      }));

      for (const result of results) {
        await cacheService.set(`Text ${Math.random()}`, result);
      }

      await cacheManager.performMaintenance();
      const stats = await cacheService.getCacheStats();

      expect(stats.totalEntries).toBeGreaterThan(0);
    });

    it('should provide maintenance statistics', async () => {
      const stats = await cacheManager.getMaintenanceStats();

      expect(stats.lastCleanup).toBeLessThan(Date.now());
      expect(stats.nextCleanup).toBeGreaterThan(Date.now());
      expect(stats.isRunning).toBe(true);
    });

    it('should handle cleanup interval management', () => {
      cacheManager.stopCleanupInterval();
      const stats = cacheManager.getMaintenanceStats();
      
      expect(stats.isRunning).toBe(false);
      
      // Restart the interval for other tests
      (cacheManager as any).startCleanupInterval();
    });
  });
}); 