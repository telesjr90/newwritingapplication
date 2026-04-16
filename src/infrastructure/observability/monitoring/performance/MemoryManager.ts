import { metrics } from '../metrics';
import { PerformanceMonitor } from './PerformanceMonitor';

export class MemoryManager extends PerformanceMonitor {
  private readonly memoryThreshold: number;
  private readonly gcThreshold: number;

  constructor(memoryThreshold: number = 0.8, gcThreshold: number = 0.9) {
    super('memory');
    this.memoryThreshold = memoryThreshold;
    this.gcThreshold = gcThreshold;
  }

  trackMemoryUsage() {
    if (typeof window === 'undefined') return;

    const memory = (performance as any).memory;
    if (!memory) return;

    const heapSize = memory.usedJSHeapSize;
    const heapLimit = memory.jsHeapSizeLimit;
    const usage = heapSize / heapLimit;

    metrics.recordMetric('heap_used', heapSize);
    metrics.recordMetric('heap_limit', heapLimit);
    metrics.recordMetric('heap_usage_percent', usage * 100);

    if (usage > this.gcThreshold) {
      this.requestGarbageCollection();
    }

    return {
      heapSize,
      heapLimit,
      usage,
      needsOptimization: usage > this.memoryThreshold,
    };
  }

  private requestGarbageCollection() {
    if (typeof window !== 'undefined' && (window as any).gc) {
      try {
        (window as any).gc();
      } catch (e) {
        // GC not available
      }
    }
  }
}
