export type WorkerStatus = 'idle' | 'running' | 'completed' | 'error';

export interface WorkerMessage<T = unknown> {
  type: string;
  payload: T;
  id: string;
  timestamp: number;
}

export interface WorkerConfig {
  maxConcurrency: number;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

export interface WorkerMetrics {
  processedCount: number;
  successCount: number;
  errorCount: number;
  averageProcessingTime: number;
}

export interface WorkerState {
  status: WorkerStatus;
  currentTask?: WorkerMessage;
  metrics: WorkerMetrics;
  lastUpdate: number;
}
