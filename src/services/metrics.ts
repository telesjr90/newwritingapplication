import { logging } from '@/services/services/logging';
import { monitoring } from '@/services/infrastructure/observability/monitoring';

export interface MetricDefinition {
  name: string;
  help: string;
  type: 'counter' | 'gauge' | 'histogram';
  labelNames?: string[];
}

export interface MetricRecord {
  name: string;
  value: number;
  type: string;
  labels?: Record<string, string>;
  timestamp: number;
}

class MetricsService {
  private metrics: Map<string, MetricDefinition> = new Map();
  private records: Map<string, MetricRecord[]> = new Map();
  private readonly MAX_HISTORY = 1000;

  reset(): void {
    this.metrics.clear();
    this.records.clear();
  }

  registerMetric(definition: MetricDefinition): void {
    this.metrics.set(definition.name, definition);
  }

  recordMetric(
    name: string,
    value: number,
    labels?: Record<string, string>
  ): void {
    const metric = this.metrics.get(name);

    if (!metric) {
      logging.warn(`Metric ${name} not registered`);
      return;
    }

    const record: MetricRecord = {
      name,
      value,
      type: metric.type,
      labels,
      timestamp: Date.now(),
    };

    const records = this.records.get(name) || [];
    records.push(record);

    // Maintain history limit
    if (records.length > this.MAX_HISTORY) {
      records.shift();
    }

    this.records.set(name, records);

    // Report to monitoring service
    monitoring.logMetrics({
      name,
      value,
      labels,
    });
  }

  getMetrics(name?: string): MetricRecord[] {
    if (name) {
      return this.records.get(name) || [];
    }

    const allRecords: MetricRecord[] = [];
    this.records.forEach(records => allRecords.push(...records));
    return allRecords;
  }
}

export const metrics = new MetricsService();
