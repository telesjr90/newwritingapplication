import { performance } from 'perf_hooks';

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface PerformanceMeasurement {
  name: string;
  startTime: number;
  endTime: number;
  duration: number;
  metadata?: Record<string, any>;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetric[] = [];
  private measurements: PerformanceMeasurement[] = [];
  private marks: Map<string, number> = new Map();
  private readonly maxMetrics: number = 1000;
  private readonly maxMeasurements: number = 1000;

  private constructor() {}

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  public mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  public measure(name: string, startMark: string, endMark: string, metadata?: Record<string, any>): void {
    const startTime = this.marks.get(startMark);
    const endTime = this.marks.get(endMark);

    if (!startTime || !endTime) {
      throw new Error(`Missing marks for measurement: ${name}`);
    }

    const measurement: PerformanceMeasurement = {
      name,
      startTime,
      endTime,
      duration: endTime - startTime,
      metadata,
    };

    this.measurements.push(measurement);

    // Clean up marks
    this.marks.delete(startMark);
    this.marks.delete(endMark);

    // Trim measurements if exceeding limit
    if (this.measurements.length > this.maxMeasurements) {
      this.measurements = this.measurements.slice(-this.maxMeasurements);
    }
  }

  public recordMetric(name: string, value: number, metadata?: Record<string, any>): void {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.push(metric);

    // Trim metrics if exceeding limit
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }
  }

  public getMetrics(name?: string): PerformanceMetric[] {
    if (name) {
      return this.metrics.filter(metric => metric.name === name);
    }
    return this.metrics;
  }

  public getMeasurements(name?: string): PerformanceMeasurement[] {
    if (name) {
      return this.measurements.filter(measurement => measurement.name === name);
    }
    return this.measurements;
  }

  public getAverageMetric(name: string): number | null {
    const metrics = this.getMetrics(name);
    if (metrics.length === 0) {return null;}

    const sum = metrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / metrics.length;
  }

  public getAverageMeasurement(name: string): number | null {
    const measurements = this.getMeasurements(name);
    if (measurements.length === 0) {return null;}

    const sum = measurements.reduce((acc, measurement) => acc + measurement.duration, 0);
    return sum / measurements.length;
  }

  public getPercentile(name: string, percentile: number): number | null {
    const measurements = this.getMeasurements(name);
    if (measurements.length === 0) {return null;}

    const sorted = measurements.map(m => m.duration).sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index];
  }

  public clearMetrics(): void {
    this.metrics = [];
  }

  public clearMeasurements(): void {
    this.measurements = [];
    this.marks.clear();
  }

  public clearAll(): void {
    this.clearMetrics();
    this.clearMeasurements();
  }

  public getStats(): {
    totalMetrics: number;
    totalMeasurements: number;
    uniqueMetricNames: string[];
    uniqueMeasurementNames: string[];
  } {
    return {
      totalMetrics: this.metrics.length,
      totalMeasurements: this.measurements.length,
      uniqueMetricNames: [...new Set(this.metrics.map(m => m.name))],
      uniqueMeasurementNames: [...new Set(this.measurements.map(m => m.name))],
    };
  }
}

// Export singleton instance
export const performanceMonitor = PerformanceMonitor.getInstance(); 