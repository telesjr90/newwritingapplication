import { metrics } from '../metrics';
import { PerformanceMonitor } from './PerformanceMonitor';

interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}

export class CacheManager extends PerformanceMonitor {
  private hits: Map<string, number> = new Map();
  private misses: Map<string, number> = new Map();
  private sizes: Map<string, number> = new Map();

  constructor() {
    super('cache');
  }

  recordCacheHit(cacheName: string) {
    const hits = (this.hits.get(cacheName) || 0) + 1;
    this.hits.set(cacheName, hits);
    this.recordCacheStats(cacheName);
  }

  recordCacheMiss(cacheName: string) {
    const misses = (this.misses.get(cacheName) || 0) + 1;
    this.misses.set(cacheName, misses);
    this.recordCacheStats(cacheName);
  }

  recordCacheSize(cacheName: string, size: number) {
    this.sizes.set(cacheName, size);
    this.recordCacheStats(cacheName);
  }

  getCacheStats(cacheName: string): CacheStats {
    const hits = this.hits.get(cacheName) || 0;
    const misses = this.misses.get(cacheName) || 0;
    const size = this.sizes.get(cacheName) || 0;
    const total = hits + misses;
    const hitRate = total > 0 ? hits / total : 0;

    return { hits, misses, size, hitRate };
  }

  private recordCacheStats(cacheName: string) {
    const stats = this.getCacheStats(cacheName);

    metrics.recordMetric('cache_hits', stats.hits, { cache: cacheName });
    metrics.recordMetric('cache_misses', stats.misses, { cache: cacheName });
    metrics.recordMetric('cache_size', stats.size, { cache: cacheName });
    metrics.recordMetric('cache_hit_rate', stats.hitRate * 100, {
      cache: cacheName,
    });
  }
}
