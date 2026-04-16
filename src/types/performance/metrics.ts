export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  context?: Record<string, unknown>;
}

export interface PerformanceThresholds {
  cpu: number;
  memory: number;
  responseTime: number;
  renderTime: number;
}

export interface ResourceMetrics {
  cpuUsage: number;
  memoryUsage: number;
  heapSize: number;
  gcPauses: number[];
}

export interface RenderMetrics {
  firstPaint: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  timeToInteractive: number;
}

export interface PerformanceReport {
  metrics: PerformanceMetric[];
  resources: ResourceMetrics;
  rendering: RenderMetrics;
  timestamp: number;
}
