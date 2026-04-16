import { logger } from '@/services/monitoring/logging/logger';

interface PerformanceMetrics {
  startTime: number;
  endTime?: number;
  duration?: number;
  name: string;
  metadata?: Record<string, unknown>;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map();

  public startTimer(name: string, metadata?: Record<string, unknown>): void {
    this.metrics.set(name, {
      startTime: performance.now(),
      name,
      metadata,
    });
  }

  public endTimer(name: string): void {
    const metric = this.metrics.get(name);
    if (!metric) {
      logger.warn(`No timer found for: ${name}`);
      return;
    }

    metric.endTime = performance.now();
    metric.duration = metric.endTime - metric.startTime;

    logger.debug(`Performance metric: ${name}`, {
      duration: metric.duration,
      metadata: metric.metadata,
    });
  }

  public getMetric(name: string): PerformanceMetrics | undefined {
    return this.metrics.get(name);
  }

  public clearMetrics(): void {
    this.metrics.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();

export function performanceDecorator(name: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      performanceMonitor.startTimer(name);
      try {
        const result = await originalMethod.apply(this, args);
        return result;
      } finally {
        performanceMonitor.endTimer(name);
      }
    };

    return descriptor;
  };
}
