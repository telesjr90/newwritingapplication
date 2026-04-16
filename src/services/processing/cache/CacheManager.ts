import { ProcessedText } from '@/services/processing/cache/types/Processing';
import { AnalysisCache, CachePriority, CacheStats } from '@/services/processing/cache/AnalysisCache';

export interface CacheConfig {
  maxMemoryMB: number;
  maxDiskMB: number;
  cleanupInterval: number;
  statsInterval: number;
}

export class CacheManager {
  private cache: AnalysisCache;
  private config: CacheConfig;
  private cleanupInterval: NodeJS.Timeout;
  private statsInterval: NodeJS.Timeout;
  private lastCleanup: number;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxMemoryMB: config.maxMemoryMB || 512,
      maxDiskMB: config.maxDiskMB || 1024,
      cleanupInterval: config.cleanupInterval || 30 * 60 * 1000, // 30 minutes
      statsInterval: config.statsInterval || 5 * 60 * 1000, // 5 minutes
    };

    this.cache = new AnalysisCache(
      this.config.maxMemoryMB,
      this.config.maxDiskMB
    );
    this.lastCleanup = Date.now();
    this.initializeIntervals();
  }

  private initializeIntervals(): void {
    // Schedule regular cache cleanup
    this.cleanupInterval = setInterval(
      () => this.runCacheCleanup(),
      this.config.cleanupInterval
    );

    // Schedule regular stats collection
    this.statsInterval = setInterval(
      () => this.collectStats(),
      this.config.statsInterval
    );
  }

  public async get(key: string): Promise<ProcessedText | null> {
    return this.cache.get(key);
  }

  public async set(
    key: string,
    data: ProcessedText,
    priority: CachePriority
  ): Promise<void> {
    await this.cache.set(key, data, priority);
  }

  public async invalidate(key: string): Promise<void> {
    await this.cache.invalidate(key);
  }

  public async clear(): Promise<void> {
    await this.cache.clear();
  }

  private async runCacheCleanup(): Promise<void> {
    this.lastCleanup = Date.now();
    const stats = this.cache.getStats();

    // If hit rate is low, we might want to adjust cache size or cleanup frequency
    if (stats.hitRate < 0.5) {
      await this.optimizeCache();
    }

    // Log cache statistics
    console.log('Cache cleanup completed:', {
      timestamp: new Date().toISOString(),
      stats: this.cache.getStats(),
    });
  }

  private async optimizeCache(): Promise<void> {
    const stats = this.cache.getStats();

    // If memory usage is high but hit rate is low, we might want to reduce cache size
    if (
      stats.memoryUsage > this.config.maxMemoryMB * 0.9 &&
      stats.hitRate < 0.3
    ) {
      // Trigger aggressive cleanup
      await this.cache.clear();
    }
  }

  private collectStats(): void {
    const stats = this.cache.getStats();
    // Here you would typically send these stats to a monitoring system
    console.log('Cache stats:', {
      timestamp: new Date().toISOString(),
      stats,
    });
  }

  public getStats(): CacheStats {
    return this.cache.getStats();
  }

  public destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }
  }
}
