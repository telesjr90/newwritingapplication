// Import statements would go here if needed

export interface MetricData {
  name: string;
  value: number;
  labels?: Record<string, string>;
  timestamp?: number;
}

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

  getMetrics(): MetricData[] {
    return [...this.metrics];
  }

  clear(): void {
    this.metrics = [];
  }
}

export const monitoring = new MonitoringService();
