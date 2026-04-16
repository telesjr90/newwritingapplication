import { ResourceOptimizer } from '../../../utils/performance/ResourceOptimizer';

describe('ResourceOptimizer', () => {
  let optimizer: ResourceOptimizer;

  beforeEach(() => {
    optimizer = new ResourceOptimizer({
      maxConcurrentLoads: 2,
      cacheSize: 1024 * 1024, // 1MB for testing
      garbageCollectionInterval: 100 // 100ms for faster testing
    });
  });

  afterEach(() => {
    optimizer.dispose();
  });

  describe('Resource Loading', () => {
    test('should load resources within concurrent limit', async () => {
      const mockImage = new Image();
      global.Image = jest.fn(() => mockImage) as any;

      const loads = [
        optimizer.loadResource('test1.jpg', 'image'),
        optimizer.loadResource('test2.jpg', 'image'),
        optimizer.loadResource('test3.jpg', 'image')
      ];

      // Simulate image loads
      setTimeout(() => {
        mockImage.onload?.();
      }, 10);

      await Promise.all(loads);
      const stats = optimizer.getResourceStats();
      expect(stats.loaded).toBe(3);
      expect(stats.loading).toBe(0);
    });

    test('should handle resource loading errors', async () => {
      const mockImage = new Image();
      global.Image = jest.fn(() => mockImage) as any;

      const loadPromise = optimizer.loadResource('error.jpg', 'image');
      
      // Simulate load error
      setTimeout(() => {
        mockImage.onerror?.(new Error('Failed to load'));
      }, 10);

      await expect(loadPromise).rejects.toThrow();
      const stats = optimizer.getResourceStats();
      expect(stats.errors).toBe(1);
    });
  });

  describe('Resource Management', () => {
    test('should collect garbage when size limit exceeded', async () => {
      const mockImage = new Image();
      Object.defineProperties(mockImage, {
        width: { value: 100 },
        height: { value: 100 }
      });
      global.Image = jest.fn(() => mockImage) as any;

      // Load enough resources to trigger garbage collection
      for (let i = 0; i < 10; i++) {
        await optimizer.loadResource(`test${i}.jpg`, 'image');
        mockImage.onload?.();
      }

      // Wait for garbage collection
      await new Promise(resolve => setTimeout(resolve, 150));

      const stats = optimizer.getResourceStats();
      expect(stats.totalSize).toBeLessThan(optimizer.config.cacheSize);
    });

    test('should prioritize resources correctly', async () => {
      const loads = [
        optimizer.loadResource('low.jpg', 'image', { priority: 0 }),
        optimizer.loadResource('high.jpg', 'image', { priority: 1 })
      ];

      await Promise.all(loads);
      const stats = optimizer.getResourceStats();
      expect(stats.count).toBe(2);
    });
  });

  describe('Lazy Loading', () => {
    test('should observe and load elements when visible', () => {
      const element = document.createElement('img');
      element.setAttribute('data-src', 'lazy.jpg');
      
      optimizer.observeElement(element);

      // Simulate intersection
      const callback = (optimizer as any).intersectionObserver.callback;
      callback([{
        isIntersecting: true,
        target: element
      }]);

      const stats = optimizer.getResourceStats();
      expect(stats.loading + stats.loaded).toBeGreaterThan(0);
    });
  });

  describe('Resource Stats', () => {
    test('should track resource statistics accurately', async () => {
      const mockImage = new Image();
      global.Image = jest.fn(() => mockImage) as any;

      await optimizer.loadResource('stats.jpg', 'image');
      mockImage.onload?.();

      const stats = optimizer.getResourceStats();
      expect(stats.count).toBe(1);
      expect(stats.loaded).toBe(1);
      expect(stats.loading).toBe(0);
      expect(stats.errors).toBe(0);
      expect(stats.totalSize).toBeGreaterThan(0);
    });
  });
}); 