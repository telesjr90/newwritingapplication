import { metrics } from '../metrics';

export class PerformanceMonitor {
  protected readonly component: string;

  constructor(component: string) {
    this.component = component;
  }

  measureOperation<T>(name: string, operation: () => T): T {
    const start = performance.now();
    try {
      return operation();
    } finally {
      const duration = performance.now() - start;
      this.recordDuration(name, duration);
    }
  }

  async measureAsyncOperation<T>(
    name: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const start = performance.now();
    try {
      return await operation();
    } finally {
      const duration = performance.now() - start;
      this.recordDuration(name, duration);
    }
  }

  protected recordDuration(operation: string, duration: number) {
    metrics.recordMetric('operation_duration', duration, {
      component: this.component,
      operation,
    });
  }
}
