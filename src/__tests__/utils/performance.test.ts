import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { performanceMonitor } from '../core/performance';

describe('Performance Monitor', () => {
  beforeEach(() => {
    performanceMonitor.reset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('measures API calls correctly', () => {
    performanceMonitor.measureAPICall('/test', 100);
    performanceMonitor.measureAPICall('/test', 200);

    const metrics = performanceMonitor.getMetrics();
    expect(metrics.apiLatency).toBe(150); // Average of 100 and 200
  });

  it('measures render times correctly', () => {
    performanceMonitor.measureRender('TestComponent', 50);
    performanceMonitor.measureRender('TestComponent', 150);

    const metrics = performanceMonitor.getMetrics();
    expect(metrics.renderTime).toBe(100); // Average of 50 and 150
  });

  it('tracks memory usage', () => {
    // Mock performance.memory
    Object.defineProperty(performance, 'memory', {
      value: {
        usedJSHeapSize: 1000000
      },
      configurable: true
    });

    vi.advanceTimersByTime(60000); // Advance 1 minute

    const metrics = performanceMonitor.getMetrics();
    expect(metrics.memoryUsage).toBe(1000000);
  });

  it('maintains performance history within limits', () => {
    // Add more than 100 measurements
    for (let i = 0; i < 150; i++) {
      performanceMonitor.measureAPICall('/test', 100);
    }

    const metrics = performanceMonitor.getMetrics();
    expect(metrics.apiLatency).toBe(100);
  });

  it('resets metrics correctly', () => {
    performanceMonitor.measureAPICall('/test', 100);
    performanceMonitor.measureRender('TestComponent', 50);

    performanceMonitor.reset();
    const metrics = performanceMonitor.getMetrics();
    expect(metrics.apiLatency).toBe(0);
    expect(metrics.renderTime).toBe(0);
    expect(metrics.memoryUsage).toBe(0);
  });
}); 