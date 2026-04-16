export interface MetricData {
  name: string;
  value: number;
  labels?: Record<string, string>;
  timestamp?: number;
}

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

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    [key: string]: {
      status: 'pass' | 'fail';
      message?: string;
      timestamp: number;
    };
  };
  timestamp: number;
}

export interface PerformanceMetrics {
  timestamp: number;
  memory: {
    heapUsed: number;
    heapTotal: number;
    external: number;
  };
  cpu: {
    system: number;
    process: number;
    user: number;
  };
  disk: {
    read: number;
    write: number;
  };
}

export interface DiskMetrics {
  free: number;
  total: number;
  used: number;
  usagePercent: number;
}

export interface SystemInfo {
  platform: string;
  arch: string;
  version: string;
  memory: {
    total: number;
    free: number;
    used: number;
  };
  cpu: {
    model: string;
    cores: number;
    speed: number;
  };
  app: {
    version: string;
    electronVersion: string;
    nodeVersion: string;
    chromeVersion: string;
  };
}

export interface MonitoringConfig {
  enabled: boolean;
  sampleRate: number;
  retentionPeriod: number;
  alertThresholds: {
    duration: number;
    memory: number;
  };
}
