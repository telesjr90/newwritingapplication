export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private measurements: Map<string, PerformanceEntry[]>;

  private constructor() {
    this.measurements = new Map();
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startMeasure(name: string) {
    performance.mark(`${name}-start`);
  }

  endMeasure(name: string) {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    
    const entries = performance.getEntriesByName(name);
    this.measurements.set(name, entries);
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`Performance measurement for ${name}:`, entries[entries.length - 1].duration);
    }
  }

  getMeasurement(name: string): PerformanceEntry[] | undefined {
    return this.measurements.get(name);
  }

  clearMeasurements() {
    this.measurements.clear();
    performance.clearMarks();
    performance.clearMeasures();
  }
} 