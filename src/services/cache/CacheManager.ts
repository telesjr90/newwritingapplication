import { AnalysisResult } from '../../types/analysis';
import { createLogger } from '../../utils/logger';
import { IndexedDBStorage } from './IndexedDBStorage';
import { CacheConfig, CachedItem, CacheStats, DEFAULT_CACHE_CONFIG } from './types';

export class CacheManager {
  private logger = createLogger('CacheManager');
  private memoryCache = new Map<string, CachedItem>();
  private storage: IndexedDBStorage;
  private config: CacheConfig;
  private stats: CacheStats = {
    memoryUsage: 0,
    itemCount: 0,
    hitRate: 0,
    missRate: 0,
    evictionCount: 0,
  };
  private hits = 0;
  private misses = 0;
  private cleanupInterval: NodeJS.Timeout;

  constructor(config: Partial<CacheConfig> = {}, isPrivateMode: boolean = false) {
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    this.storage = new IndexedDBStorage(isPrivateMode);
    this.cleanupInterval = setInterval(() => this.cleanup(), this.config.cleanupInterval);
    this.monitorMemory();
  }

  async get(key: string): Promise<AnalysisResult | null> {
    // Check memory cache first
    const memoryItem = this.memoryCache.get(key);
    if (memoryItem) {
      if (this.isExpired(memoryItem)) {
        this.memoryCache.delete(key);
        this.hits--;
        this.misses++;
      } else {
        this.updateItemAccess(memoryItem);
        this.hits++;
        return memoryItem.value;
      }
    }

    // Try IndexedDB if not in memory
    const diskItem = await this.storage.get(key);
    if (diskItem && !this.isExpired(diskItem)) {
      // Promote to memory if within size limits
      if (diskItem.size <= this.config.persistThreshold) {
        await this.promoteToMemory(diskItem);
      }
      this.hits++;
      return diskItem.value;
    }

    this.misses++;
    return null;
  }

  async set(key: string, value: AnalysisResult, metadata: CachedItem['metadata']): Promise<void> {
    const size = this.calculateSize(value);
    const item: CachedItem = {
      key,
      value,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccessed: Date.now(),
      size,
      metadata,
    };

    // Store in memory if small enough
    if (size <= this.config.persistThreshold) {
      await this.setInMemory(item);
    }

    // Always persist to disk if not in private mode
    if (!item.metadata.isPrivate) {
      await this.storage.set(key, item);
    }
  }

  async delete(key: string): Promise<void> {
    this.memoryCache.delete(key);
    await this.storage.delete(key);
  }

  async clear(): Promise<void> {
    this.memoryCache.clear();
    await this.storage.clear();
    this.resetStats();
  }

  getStats(): CacheStats {
    const totalRequests = this.hits + this.misses;
    return {
      ...this.stats,
      hitRate: totalRequests ? this.hits / totalRequests : 0,
      missRate: totalRequests ? this.misses / totalRequests : 0,
      itemCount: this.memoryCache.size,
    };
  }

  private async setInMemory(item: CachedItem): Promise<void> {
    // Check if we need to make space
    while (this.getCurrentMemoryUsage() + item.size > this.config.maxMemoryMB * 1024 * 1024) {
      if (!this.evictLeastRecent()) {
        // If we can't evict anymore, don't store in memory
        return;
      }
    }

    this.memoryCache.set(item.key, item);
    this.updateMemoryUsage();
  }

  private async promoteToMemory(item: CachedItem): Promise<void> {
    const updatedItem = {
      ...item,
      lastAccessed: Date.now(),
      accessCount: item.accessCount + 1,
    };
    await this.setInMemory(updatedItem);
  }

  private updateItemAccess(item: CachedItem): void {
    item.lastAccessed = Date.now();
    item.accessCount++;
  }

  private isExpired(item: CachedItem): boolean {
    const adjustedTTL = this.calculateAdjustedTTL(item);
    return Date.now() - item.timestamp > adjustedTTL;
  }

  private calculateAdjustedTTL(item: CachedItem): number {
    return this.config.ttl * (1 + Math.log(item.accessCount));
  }

  private calculateSize(value: any): number {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  }

  private getCurrentMemoryUsage(): number {
    let total = 0;
    this.memoryCache.forEach(item => {
      total += item.size;
    });
    return total;
  }

  private updateMemoryUsage(): void {
    this.stats.memoryUsage = this.getCurrentMemoryUsage();
  }

  private evictLeastRecent(): boolean {
    let leastRecentKey: string | null = null;
    let leastRecentAccess = Date.now();

    this.memoryCache.forEach((item, key) => {
      if (item.lastAccessed < leastRecentAccess) {
        leastRecentAccess = item.lastAccessed;
        leastRecentKey = key;
      }
    });

    if (leastRecentKey) {
      this.memoryCache.delete(leastRecentKey);
      this.stats.evictionCount++;
      this.updateMemoryUsage();
      return true;
    }

    return false;
  }

  private cleanup(): void {
    const now = Date.now();
    let removedCount = 0;

    // Remove expired items
    this.memoryCache.forEach((item, key) => {
      if (this.isExpired(item)) {
        this.memoryCache.delete(key);
        removedCount++;
      }
    });

    if (removedCount > 0) {
      this.updateMemoryUsage();
      this.logger.info(`Cleaned up ${removedCount} expired items`);
    }

    // Check memory pressure
    this.monitorMemory();
  }

  private monitorMemory(): void {
    if (typeof performance !== 'undefined' && performance.memory) {
      const usage = performance.memory.usedJSHeapSize;
      const maxMemory = this.config.maxMemoryMB * 1024 * 1024;

      if (usage > maxMemory) {
        this.cleanup();
        if (usage > maxMemory * 1.2) {
          this.flushLeastUsedToDisk();
        }
      }
    }
  }

  private async flushLeastUsedToDisk(): Promise<void> {
    const items = Array.from(this.memoryCache.entries())
      .sort(([, a], [, b]) => a.lastAccessed - b.lastAccessed)
      .slice(0, Math.ceil(this.memoryCache.size * 0.2)); // Flush 20% of items

    for (const [key, item] of items) {
      if (!item.metadata.isPrivate) {
        await this.storage.set(key, item);
      }
      this.memoryCache.delete(key);
    }

    this.updateMemoryUsage();
    this.logger.info(`Flushed ${items.length} items to disk`);
  }

  private resetStats(): void {
    this.hits = 0;
    this.misses = 0;
    this.stats = {
      memoryUsage: 0,
      itemCount: 0,
      hitRate: 0,
      missRate: 0,
      evictionCount: 0,
    };
  }

  dispose(): void {
    clearInterval(this.cleanupInterval);
  }
}
