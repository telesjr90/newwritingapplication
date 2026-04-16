import { metrics } from '../metrics';
import { PerformanceMonitor } from './PerformanceMonitor';

export class ResourceOptimizer extends PerformanceMonitor {
  private readonly maxMemoryUsage: number;
  private readonly maxCpuUsage: number;

  constructor(maxMemoryUsage: number = 0.8, maxCpuUsage: number = 0.9) {
    super('resources');
    this.maxMemoryUsage = maxMemoryUsage;
    this.maxCpuUsage = maxCpuUsage;
  }

  checkResourceUsage(): { memoryOk: boolean; cpuOk: boolean } {
    const memoryUsage = this.getCurrentMemoryUsage();
    const cpuUsage = this.getCurrentCpuUsage();

    metrics.recordMetric('memory_usage_percent', memoryUsage);
    metrics.recordMetric('cpu_usage_percent', cpuUsage);

    return {
      memoryOk: memoryUsage <= this.maxMemoryUsage,
      cpuOk: cpuUsage <= this.maxCpuUsage,
    };
  }

  private getCurrentMemoryUsage(): number {
    if (typeof window !== 'undefined') {
      const memory = (performance as any).memory;
      if (memory) {
        return memory.usedJSHeapSize / memory.jsHeapSizeLimit;
      }
    }
    return 0;
  }

  private getCurrentCpuUsage(): number {
    // Note: CPU usage measurement in browser is limited
    // This is a placeholder that could be implemented with more sophisticated monitoring
    return 0;
  }
}
