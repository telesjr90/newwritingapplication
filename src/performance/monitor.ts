export interface PerformanceMonitor {
  startTimer: (label: string) => void;
  endTimer: (label: string) => number;
  recordMetric: (name: string, value: number) => void;
  getMetrics: () => Record<string, number>;
  trackOperation: (name: string, timestamp: number) => void;
}

class PerformanceMonitorImpl implements PerformanceMonitor {
  private timers: Map<string, number> = new Map();
  private metrics: Map<string, number> = new Map();
  private operations: Map<string, number[]> = new Map();
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  startTimer(label: string): void {
    const key = `${this.context}:${label}`;
    this.timers.set(key, performance.now());
  }

  endTimer(label: string): number {
    const key = `${this.context}:${label}`;
    const startTime = this.timers.get(key);
    if (!startTime) {
      throw new Error(`No timer found for label: ${label}`);
    }
    const duration = performance.now() - startTime;
    this.timers.delete(key);
    this.recordMetric(`${key}_duration`, duration);
    return duration;
  }

  recordMetric(name: string, value: number): void {
    const key = `${this.context}:${name}`;
    this.metrics.set(key, value);
  }

  getMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }

  trackOperation(name: string, timestamp: number): void {
    const key = `${this.context}:${name}`;
    if (!this.operations.has(key)) {
      this.operations.set(key, []);
    }
    this.operations.get(key)?.push(timestamp);
  }
}

export const createPerformanceMonitor = (context: string = 'default'): PerformanceMonitor => 
  new PerformanceMonitorImpl(context);

export const monitor = createPerformanceMonitor(); 