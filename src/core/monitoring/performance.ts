interface PerformanceMetric {
  component: string;
  action: string;
  duration: number;
  timestamp: string;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private readonly maxMetrics = 1000;

  trackInteraction(component: string, action: string, duration: number): void {
    const metric: PerformanceMetric = {
      component,
      action,
      duration,
      timestamp: new Date().toISOString(),
    };

    this.metrics.push(metric);
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.log(
        `[Performance] ${component} - ${action}: ${duration.toFixed(2)}ms`
      );
    }
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  clearMetrics(): void {
    this.metrics = [];
  }

  getAverageMetrics(): Record<string, number> {
    const averages: Record<string, { total: number; count: number }> = {};

    this.metrics.forEach(metric => {
      const key = `${metric.component}-${metric.action}`;
      if (!averages[key]) {
        averages[key] = { total: 0, count: 0 };
      }
      averages[key].total += metric.duration;
      averages[key].count += 1;
    });

    return Object.entries(averages).reduce(
      (acc, [key, { total, count }]) => ({
        ...acc,
        [key]: total / count,
      }),
      {}
    );
  }
}

export const performanceMonitor = new PerformanceMonitor();

export function performanceDecorator(action: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const start = performance.now();
      try {
        const result = await originalMethod.apply(this, args);
        const duration = performance.now() - start;
        performanceMonitor.trackInteraction(
          target.constructor.name,
          action,
          duration
        );
        return result;
      } catch (error) {
        const duration = performance.now() - start;
        performanceMonitor.trackInteraction(
          target.constructor.name,
          `${action}-error`,
          duration
        );
        throw error;
      }
    };

    return descriptor;
  };
}
