export type WorkerMessageType =
  | 'ANALYZE_CHUNK'
  | 'CHUNK_COMPLETE'
  | 'ERROR'
  | 'TERMINATE';

export interface WorkerMessage {
  id: number;
  type: string;
  data: {
    text?: string;
    options?: {
      [key: string]: any;
    };
    [key: string]: any;
  };
}

export interface WorkerResponse {
  id: number;
  type: string;
  payload: any;
  error: string | null;
  processingTime?: number;
  chunkId?: any;
}

export interface WorkerOptions {
  chunkSize?: number;
  timeout?: number;
  priority?: 'high' | 'normal' | 'low';
  retryCount?: number;
}

export interface WorkerStats {
  activeWorkers: number;
  queuedTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageProcessingTime: number;
}

export interface DetectedCharacter {
  name: string;
  role: string;
  traits: string[];
  relationships: {
    with: string;
    type: string;
    strength: number;
  }[];
  arc: {
    type: string;
    stages: {
      description: string;
      progress: number;
    }[];
  };
}

export interface CharacterTrait {
  name: string;
  confidence: number;
  evidence: string[];
}

export interface Relationship {
  from: string;
  to: string;
  type: string;
  strength: number;
  evidence: string[];
}

export interface WorkerAnalysisResult {
  characters: DetectedCharacter[];
  traits: Map<string, CharacterTrait[]>;
  relationships: Map<string, Relationship[]>;
  startIndex: number;
}

export interface WorkerError {
  message: string;
  code: string;
  details?: any;
}

export interface AnalysisChunk {
  text: string;
  startIndex: number;
  options: {
    includeTraits?: boolean;
    includeRelationships?: boolean;
    [key: string]: any;
  };
}

export interface StreamProcessorOptions {
  chunkSize?: number;
  onProgress?: (progress: number) => void;
  streamProcessing?: boolean;
}

export interface ProcessingResult {
  id: string;
  result: any;
  error?: string;
  processingTime: number;
}

export interface WorkerMetrics {
  taskCount: number;
  successCount: number;
  errorCount: number;
  averageProcessingTime: number;
  memoryUsage: number;
  cpuUsage: number;
}

export interface WorkerHealth {
  status: 'healthy' | 'unhealthy';
  lastCheck: number;
  errorCount: number;
  responseTime: number;
}

export interface WorkerTask {
  id: string;
  type: string;
  data: any;
  priority?: number;
  timeout?: number;
}
