import { z } from 'zod';

export interface LazyLoaderConfig {
  pageSize: number;
  maxConcurrent: number;
  preloadCount: number;
  cacheSize: number;
}

const LazyLoaderConfigSchema = z.object({
  pageSize: z.number().min(1),
  maxConcurrent: z.number().min(1),
  preloadCount: z.number().min(0),
  cacheSize: z.number().min(1)
});

export class LazyLoaderError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'LazyLoaderError';
  }
}

export interface Page<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  nextCursor?: string;
}

export interface LoadOptions {
  cursor?: string;
  filter?: Record<string, unknown>;
  sort?: Record<string, 'asc' | 'desc'>;
}

export class LazyLoader<T> {
  private readonly config: LazyLoaderConfig;
  private cache: Map<string, T[]>;
  private loading: Set<string>;
  private preloadQueue: string[];

  constructor(
    private readonly loader: (options: LoadOptions) => Promise<Page<T>>,
    config: Partial<LazyLoaderConfig> = {}
  ) {
    this.config = LazyLoaderConfigSchema.parse({
      pageSize: 20,
      maxConcurrent: 3,
      preloadCount: 2,
      cacheSize: 100,
      ...config
    });

    this.cache = new Map();
    this.loading = new Set();
    this.preloadQueue = [];
  }

  private getCacheKey(options: LoadOptions): string {
    return JSON.stringify({
      cursor: options.cursor,
      filter: options.filter,
      sort: options.sort
    });
  }

  private async loadPage(options: LoadOptions): Promise<Page<T>> {
    const cacheKey = this.getCacheKey(options);

    if (this.cache.has(cacheKey)) {
      const items = this.cache.get(cacheKey)!;
      return {
        items,
        total: items.length,
        hasMore: false
      };
    }

    if (this.loading.has(cacheKey)) {
      await new Promise(resolve => {
        const checkCache = () => {
          if (!this.loading.has(cacheKey)) {
            resolve(undefined);
          } else {
            setTimeout(checkCache, 100);
          }
        };
        checkCache();
      });
      return this.loadPage(options);
    }

    try {
      this.loading.add(cacheKey);
      const page = await this.loader({
        ...options,
        pageSize: this.config.pageSize
      });

      this.cache.set(cacheKey, page.items);
      this.maintainCacheSize();

      if (page.hasMore && page.nextCursor) {
        this.queuePreload({
          ...options,
          cursor: page.nextCursor
        });
      }

      return page;
    } finally {
      this.loading.delete(cacheKey);
    }
  }

  private maintainCacheSize(): void {
    if (this.cache.size > this.config.cacheSize) {
      const keysToDelete = Array.from(this.cache.keys())
        .slice(0, this.cache.size - this.config.cacheSize);
      
      for (const key of keysToDelete) {
        this.cache.delete(key);
      }
    }
  }

  private queuePreload(options: LoadOptions): void {
    const cacheKey = this.getCacheKey(options);
    
    if (!this.cache.has(cacheKey) && !this.loading.has(cacheKey)) {
      this.preloadQueue.push(cacheKey);
      this.processPreloadQueue();
    }
  }

  private async processPreloadQueue(): Promise<void> {
    if (this.loading.size >= this.config.maxConcurrent) {
      return;
    }

    while (
      this.preloadQueue.length > 0 &&
      this.loading.size < this.config.maxConcurrent
    ) {
      const cacheKey = this.preloadQueue.shift()!;
      if (!this.cache.has(cacheKey) && !this.loading.has(cacheKey)) {
        try {
          const options = JSON.parse(cacheKey);
          await this.loadPage(options);
        } catch (error) {
          console.error('Preload failed:', error);
        }
      }
    }
  }

  public async load(options: LoadOptions = {}): Promise<Page<T>> {
    try {
      return await this.loadPage(options);
    } catch (error) {
      throw new LazyLoaderError('Failed to load data', error);
    }
  }

  public clearCache(): void {
    this.cache.clear();
    this.preloadQueue = [];
  }

  public getCacheSize(): number {
    return this.cache.size;
  }

  public getLoadingCount(): number {
    return this.loading.size;
  }

  public isLoading(options: LoadOptions): boolean {
    return this.loading.has(this.getCacheKey(options));
  }

  public hasCached(options: LoadOptions): boolean {
    return this.cache.has(this.getCacheKey(options));
  }
} 