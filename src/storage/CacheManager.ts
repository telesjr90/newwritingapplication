import { CacheEntry, CacheMetrics, StorageConfig, StorageEvent } from './types';

export class CacheManager<T> {
  private cache: Map<string, CacheEntry<T>> = new Map();
  private metrics: CacheMetrics = {
    totalSize: 0,
    entryCount: 0,
    hitRate: 0,
    missRate: 0,
    evictionCount: 0,
  };

  private totalHits = 0;
  private totalAccesses = 0;

  constructor(
    private config: Pick<StorageConfig, 'cacheSize' | 'cleanupThreshold'>,
    private onEvent: (event: StorageEvent) => void
  ) {}

  async get(key: string): Promise<T | null> {
    this.totalAccesses++;
    const entry = this.cache.get(key);

    if (!entry) {
      this.updateHitRate();
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.delete(key);
      return null;
    }

    this.totalHits++;
    entry.lastAccessed = Date.now();
    this.updateHitRate();
    return entry.data;
  }

  async set(
    key: string,
    value: T,
    size: number,
    ttl: number = 3600000
  ): Promise<void> {
    if (size > this.config.cacheSize) {
      throw new StorageError('Entry too large for cache', {
        code: 'cache_full',
        operation: 'cache',
        retryable: false,
      });
    }

    // Ensure space for new entry
    while (this.metrics.totalSize + size > this.config.cacheSize) {
      await this.evictLRU();
    }

    const entry: CacheEntry<T> = {
      data: value,
      size,
      lastAccessed: Date.now(),
      expiresAt: Date.now() + ttl,
    };

    this.cache.set(key, entry);
    this.metrics.totalSize += size;
    this.metrics.entryCount++;
  }

  delete(key: string): void {
    const entry = this.cache.get(key);
    if (entry) {
      this.metrics.totalSize -= entry.size;
      this.metrics.entryCount--;
      this.cache.delete(key);
    }
  }

  clear(): void {
    this.cache.clear();
    this.resetMetrics();
  }

  getMetrics(): CacheMetrics {
    return { ...this.metrics };
  }

  // Private methods
  private async evictLRU(): Promise<void> {
    if (this.cache.size === 0) return;

    let oldestKey: string | null = null;
    let oldestAccess = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestAccess) {
        oldestAccess = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      const entry = this.cache.get(oldestKey)!;
      this.delete(oldestKey);
      this.metrics.evictionCount++;

      this.onEvent({
        type: 'cache_eviction',
        documentId: oldestKey.split(':')[0],
        segmentId: oldestKey,
        timestamp: Date.now(),
        data: { size: entry.size },
      });
    }
  }

  private updateHitRate(): void {
    this.metrics.hitRate = this.totalHits / this.totalAccesses;
    this.metrics.missRate = 1 - this.metrics.hitRate;
  }

  private resetMetrics(): void {
    this.metrics = {
      totalSize: 0,
      entryCount: 0,
      hitRate: 0,
      missRate: 0,
      evictionCount: 0,
    };
    this.totalHits = 0;
    this.totalAccesses = 0;
  }

  // Cleanup and maintenance
  async runMaintenance(): Promise<void> {
    const now = Date.now();
    const expiredKeys: string[] = [];

    // Find expired entries
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        expiredKeys.push(key);
      }
    }

    // Remove expired entries
    for (const key of expiredKeys) {
      this.delete(key);
    }

    // Check if cleanup is needed
    if (this.metrics.totalSize > this.config.cleanupThreshold) {
      this.onEvent({
        type: 'cleanup_started',
        documentId: 'cache',
        timestamp: now,
        data: { currentSize: this.metrics.totalSize },
      });

      // Evict entries until we're under the threshold
      while (this.metrics.totalSize > this.config.cleanupThreshold) {
        await this.evictLRU();
      }

      this.onEvent({
        type: 'cleanup_completed',
        documentId: 'cache',
        timestamp: Date.now(),
        data: { newSize: this.metrics.totalSize },
      });
    }
  }
}
