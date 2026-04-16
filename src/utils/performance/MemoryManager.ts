interface MemoryConfig {
  maxHeapSize: number;
  gcThreshold: number;
  enableAutoCleanup: boolean;
  cleanupInterval: number;
  cacheLimit: number;
}

interface MemoryStats {
  heapUsed: number;
  heapTotal: number;
  cacheSize: number;
  gcCount: number;
  lastGC: number;
}

export class MemoryManager {
  private config: MemoryConfig;
  private stats: MemoryStats;
  private cache: Map<string, { data: any; expires: number }>;
  private cleanupInterval: NodeJS.Timer | null = null;
  private disposables: Set<{ dispose: () => void }>;

  constructor(config: Partial<MemoryConfig> = {}) {
    this.config = {
      maxHeapSize: 512 * 1024 * 1024, // 512MB
      gcThreshold: 0.8, // 80% of max heap
      enableAutoCleanup: true,
      cleanupInterval: 60000, // 1 minute
      cacheLimit: 1000,
      ...config
    };

    this.stats = {
      heapUsed: 0,
      heapTotal: 0,
      cacheSize: 0,
      gcCount: 0,
      lastGC: 0
    };

    this.cache = new Map();
    this.disposables = new Set();
    this.initialize();
  }

  private initialize(): void {
    if (this.config.enableAutoCleanup) {
      this.startAutoCleanup();
    }
    this.updateStats();
  }

  private startAutoCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  async cleanup(): Promise<void> {
    await this.updateStats();

    if (this.stats.heapUsed > this.config.maxHeapSize * this.config.gcThreshold) {
      await this.forceGarbageCollection();
    }

    this.cleanCache();
    this.disposeUnusedResources();
  }

  private async updateStats(): Promise<void> {
    if (globalThis.performance && performance.memory) {
      const memory = performance.memory;
      this.stats.heapUsed = memory.usedJSHeapSize;
      this.stats.heapTotal = memory.totalJSHeapSize;
    }
    this.stats.cacheSize = this.cache.size;
  }

  private async forceGarbageCollection(): Promise<void> {
    // Clear cache if memory pressure is high
    if (this.stats.heapUsed > this.config.maxHeapSize * 0.9) {
      this.cache.clear();
    }

    // Dispose registered resources
    this.disposables.forEach(disposable => {
      try {
        disposable.dispose();
      } catch (error) {
        console.error('Error disposing resource:', error);
      }
    });

    // Update GC stats
    this.stats.gcCount++;
    this.stats.lastGC = Date.now();
  }

  registerDisposable(disposable: { dispose: () => void }): void {
    this.disposables.add(disposable);
  }

  unregisterDisposable(disposable: { dispose: () => void }): void {
    this.disposables.delete(disposable);
  }

  setCacheItem(
    key: string,
    value: any,
    ttl: number = 3600000 // 1 hour default
  ): void {
    if (this.cache.size >= this.config.cacheLimit) {
      this.cleanCache();
    }

    this.cache.set(key, {
      data: value,
      expires: Date.now() + ttl
    });
  }

  getCacheItem<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) {return null;}

    if (item.expires < Date.now()) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  private cleanCache(): void {
    const now = Date.now();
    for (const [key, item] of this.cache) {
      if (item.expires < now) {
        this.cache.delete(key);
      }
    }
  }

  private disposeUnusedResources(): void {
    // Implementation would depend on specific resource types
    // For example, disposing WebGL textures, Web Workers, etc.
  }

  getStats(): MemoryStats {
    return { ...this.stats };
  }

  setMaxHeapSize(size: number): void {
    this.config.maxHeapSize = size;
  }

  dispose(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    this.cache.clear();
    this.disposables.forEach(disposable => {
      try {
        disposable.dispose();
      } catch (error) {
        console.error('Error disposing resource:', error);
      }
    });
    this.disposables.clear();
  }
} 