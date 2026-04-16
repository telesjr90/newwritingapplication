import { MetricData } from '../types';

class MonitoringService {
  private metrics: MetricData[] = [];
  private readonly MAX_METRICS = 1000;

  logMetrics(data: MetricData): void {
    const metric: MetricData = {
      ...data,
      timestamp: data.timestamp || Date.now(),
    };

    this.metrics.push(metric);

    // Maintain metrics limit
    if (this.metrics.length > this.MAX_METRICS) {
      this.metrics.shift();
    }

    // In development, log to console
    if (process.env.NODE_ENV === 'development') {
      console.log('Metric recorded:', metric);
    }
  }

  logEvent(event: string, data?: Record<string, unknown>): void {
    this.logMetrics({
      name: event,
      value: 1,
      labels: data as Record<string, string>,
      timestamp: Date.now(),
    });
  }

  logError(error: Error, context?: Record<string, unknown>): void {
    this.logEvent('error', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...context,
    });
  }

  getMetrics(): MetricData[] {
    return [...this.metrics];
  }

  clear(): void {
    this.metrics = [];
  }
}

export const monitoring = new MonitoringService();
