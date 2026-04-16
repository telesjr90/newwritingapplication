import { LazyLoader, LazyLoaderConfig, LazyLoaderError, Page, LoadOptions } from '../../../utils/lazy/lazyLoader';

describe('LazyLoader', () => {
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const createMockData = (start: number, count: number): any[] => {
    return Array.from({ length: count }, (_, i) => ({
      id: start + i,
      value: `Item ${start + i}`
    }));
  };

  const createMockLoader = (totalItems: number = 100, pageDelay: number = 0) => {
    return async (options: LoadOptions): Promise<Page<any>> => {
      if (pageDelay) {
        await delay(pageDelay);
      }

      const cursor = options.cursor ? parseInt(options.cursor) : 0;
      const pageSize = 20;
      const items = createMockData(cursor, Math.min(pageSize, totalItems - cursor));
      const hasMore = cursor + pageSize < totalItems;

      return {
        items,
        total: totalItems,
        hasMore,
        nextCursor: hasMore ? String(cursor + pageSize) : undefined
      };
    };
  };

  describe('constructor', () => {
    it('should create instance with default config', () => {
      const loader = new LazyLoader(createMockLoader());
      expect(loader).toBeInstanceOf(LazyLoader);
    });

    it('should create instance with custom config', () => {
      const config: Partial<LazyLoaderConfig> = {
        pageSize: 10,
        maxConcurrent: 2,
        preloadCount: 1,
        cacheSize: 50
      };
      const loader = new LazyLoader(createMockLoader(), config);
      expect(loader).toBeInstanceOf(LazyLoader);
    });

    it('should throw error with invalid config', () => {
      expect(() => new LazyLoader(createMockLoader(), { pageSize: 0 }))
        .toThrow();
    });
  });

  describe('load', () => {
    it('should load first page successfully', async () => {
      const loader = new LazyLoader(createMockLoader(100));
      const page = await loader.load();

      expect(page.items).toHaveLength(20);
      expect(page.total).toBe(100);
      expect(page.hasMore).toBe(true);
      expect(page.nextCursor).toBe('20');
    });

    it('should handle empty results', async () => {
      const loader = new LazyLoader(createMockLoader(0));
      const page = await loader.load();

      expect(page.items).toHaveLength(0);
      expect(page.hasMore).toBe(false);
      expect(page.nextCursor).toBeUndefined();
    });

    it('should load multiple pages', async () => {
      const loader = new LazyLoader(createMockLoader(100));
      
      const page1 = await loader.load();
      expect(page1.items[0].id).toBe(0);
      expect(page1.nextCursor).toBe('20');

      const page2 = await loader.load({ cursor: page1.nextCursor });
      expect(page2.items[0].id).toBe(20);
      expect(page2.nextCursor).toBe('40');
    });

    it('should handle loading errors', async () => {
      const errorLoader = async () => {
        throw new Error('Loading failed');
      };

      const loader = new LazyLoader(errorLoader);
      await expect(loader.load()).rejects.toThrow(LazyLoaderError);
    });
  });

  describe('caching', () => {
    it('should cache loaded pages', async () => {
      const mockLoader = jest.fn(createMockLoader(100));
      const loader = new LazyLoader(mockLoader);

      const page1 = await loader.load();
      expect(mockLoader).toHaveBeenCalledTimes(1);

      const page2 = await loader.load();
      expect(mockLoader).toHaveBeenCalledTimes(1);
      expect(page2).toEqual(page1);
    });

    it('should maintain cache size limit', async () => {
      const loader = new LazyLoader(createMockLoader(1000), {
        cacheSize: 2,
        pageSize: 10
      });

      await loader.load();
      await loader.load({ cursor: '10' });
      await loader.load({ cursor: '20' });

      expect(loader.getCacheSize()).toBe(2);
    });

    it('should clear cache', async () => {
      const loader = new LazyLoader(createMockLoader(100));
      
      await loader.load();
      expect(loader.getCacheSize()).toBe(1);

      loader.clearCache();
      expect(loader.getCacheSize()).toBe(0);
    });
  });

  describe('concurrent loading', () => {
    it('should handle concurrent requests', async () => {
      const loader = new LazyLoader(createMockLoader(100, 100));
      
      const [page1, page2] = await Promise.all([
        loader.load(),
        loader.load()
      ]);

      expect(page1).toEqual(page2);
      expect(loader.getCacheSize()).toBe(1);
    });

    it('should respect maxConcurrent limit', async () => {
      const mockLoader = jest.fn(createMockLoader(100, 50));
      const loader = new LazyLoader(mockLoader, {
        maxConcurrent: 2
      });

      const loadPromises = Array.from({ length: 5 }, (_, i) =>
        loader.load({ cursor: String(i * 20) })
      );

      await Promise.all(loadPromises);
      expect(mockLoader).toHaveBeenCalled();
      expect(loader.getLoadingCount()).toBe(0);
    });
  });

  describe('preloading', () => {
    it('should preload next pages', async () => {
      const mockLoader = jest.fn(createMockLoader(100));
      const loader = new LazyLoader(mockLoader, {
        preloadCount: 1
      });

      await loader.load();
      await delay(100); // Wait for preload

      expect(mockLoader).toHaveBeenCalledTimes(2);
      expect(loader.getCacheSize()).toBe(2);
    });

    it('should handle preload errors gracefully', async () => {
      let shouldFail = false;
      const mockLoader = jest.fn(async (options: LoadOptions) => {
        if (shouldFail) {
          throw new Error('Preload failed');
        }
        return createMockLoader(100)(options);
      });

      const loader = new LazyLoader(mockLoader, {
        preloadCount: 1
      });

      shouldFail = false;
      await loader.load();
      
      shouldFail = true;
      await delay(100); // Wait for preload attempt

      expect(loader.getCacheSize()).toBe(1);
    });
  });

  describe('utility methods', () => {
    it('should check loading status', async () => {
      const loader = new LazyLoader(createMockLoader(100, 100));
      
      const loadPromise = loader.load();
      expect(loader.isLoading({})).toBe(true);
      
      await loadPromise;
      expect(loader.isLoading({})).toBe(false);
    });

    it('should check cache status', async () => {
      const loader = new LazyLoader(createMockLoader(100));
      
      expect(loader.hasCached({})).toBe(false);
      await loader.load();
      expect(loader.hasCached({})).toBe(true);
    });

    it('should handle different cache keys', async () => {
      const loader = new LazyLoader(createMockLoader(100));
      
      await loader.load({ filter: { status: 'active' } });
      expect(loader.hasCached({ filter: { status: 'active' } })).toBe(true);
      expect(loader.hasCached({ filter: { status: 'inactive' } })).toBe(false);
    });
  });
}); 