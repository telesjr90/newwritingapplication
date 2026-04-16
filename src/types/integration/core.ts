export interface IntegrationConfig {
  enabled: boolean;
  endpoint: string;
  apiKey?: string;
  timeout: number;
}

export interface IntegrationResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface IntegrationMetrics {
  requestCount: number;
  successCount: number;
  errorCount: number;
  averageResponseTime: number;
}

export interface IntegrationStatus {
  isConnected: boolean;
  lastSync: number;
  metrics: IntegrationMetrics;
}
