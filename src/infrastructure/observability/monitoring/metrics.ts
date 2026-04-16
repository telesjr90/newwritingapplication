class MetricsService {
  private metrics: Map<string, number[]> = new Map();
  private labels: Map<string, Record<string, string>[]> = new Map();

  recordMetric(name: string, value: number, labels?: Record<string, string>) {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
      this.labels.set(name, []);
    }

    this.metrics.get(name)?.push(value);
    this.labels.get(name)?.push(labels || {});
  }

  getMetrics(name: string): {
    values: number[];
    labels: Record<string, string>[];
  } {
    return {
      values: this.metrics.get(name) || [],
      labels: this.labels.get(name) || [],
    };
  }

  clearMetrics(name: string) {
    this.metrics.delete(name);
    this.labels.delete(name);
  }

  clearAllMetrics() {
    this.metrics.clear();
    this.labels.clear();
  }
}

export const metrics = new MetricsService();
