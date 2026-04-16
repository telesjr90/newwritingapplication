'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const { performanceMonitor } = require('./performance');

describe('Performance Monitor', () => {
  beforeEach(() => {
    // Reset metrics before each test
    performanceMonitor.metrics = [];
  });

  it('measures API call duration', async () => {
    const mockApiCall = async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return { data: 'test' };
    };

    const result = await performanceMonitor.measureApiCall(
      'test-api',
      mockApiCall
    );
    expect(result.data).toBe('test');
    expect(performanceMonitor.metrics.length).toBeGreaterThan(0);
    expect(performanceMonitor.metrics[0].type).toBe('api');
    expect(performanceMonitor.metrics[0].name).toBe('test-api');
    expect(performanceMonitor.metrics[0].duration).toBeGreaterThanOrEqual(100);
  });

  it('measures component render time', () => {
    const startTime = Date.now();
    performanceMonitor.startComponentRender('test-component');

    // Simulate some work
    let x = 0;
    for (let i = 0; i < 1000000; i++) {
      x += i;
    }

    performanceMonitor.endComponentRender('test-component');

    expect(performanceMonitor.metrics.length).toBeGreaterThan(0);
    expect(performanceMonitor.metrics[0].type).toBe('render');
    expect(performanceMonitor.metrics[0].name).toBe('test-component');
    expect(performanceMonitor.metrics[0].duration).toBeGreaterThan(0);
  });

  it('tracks memory usage', () => {
    performanceMonitor.trackMemoryUsage();
    expect(performanceMonitor.metrics.length).toBeGreaterThan(0);
    expect(performanceMonitor.metrics[0].type).toBe('memory');
    expect(performanceMonitor.metrics[0].value).toBeGreaterThan(0);
  });
});
