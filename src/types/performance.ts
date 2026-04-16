export interface PerformanceMetric {
  id: string;
  operation: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  memory?: MemoryMetrics;
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface MemoryMetrics {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

export interface PerformanceSnapshot {
  metrics: PerformanceMetric[];
  averages: {
    duration: number;
    memoryUsage: number;
  };
  trends: {
    durations: number[];
    memoryUsage: number[];
    timestamps: string[];
  };
}

export type OperationType = 
  | 'cognitive-analysis'
  | 'belief-analysis'
  | 'pattern-detection'
  | 'graph-rendering';

export interface MonitoringConfig {
  enabled: boolean;
  sampleRate: number;
  retentionPeriod: number;
  alertThresholds: {
    duration: number;
    memory: number;
  };
} 