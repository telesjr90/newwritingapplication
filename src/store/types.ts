import type { EditorState } from '@/features/editor/types';
import { AnalysisState } from '@/store/features/analysis/types';
import { ProjectState } from '@/store/features/project/types';
import { TemplateState } from '@/store/features/template/types';

/**
 * Root state interface combining all feature states
 */
export interface RootState {
  template: TemplateState;
  project: ProjectState;
  analysis: AnalysisState;
  editor: EditorState;
  // Add other feature states here as needed
}

/**
 * Async thunk types
 */
export interface ThunkConfig {
  state: RootState;
  rejectValue: Error;
}

/**
 * Action types
 */
export interface AsyncAction<T = void> {
  type: string;
  payload?: T;
  error?: Error;
  meta?: Record<string, unknown>;
}

// NLP Service Types
export type NLPServiceId = 'stanza' | 'allennlp' | 'flair' | 'ollama';

export interface NLPServiceStatus {
  id: string;
  status: 'initializing' | 'ready' | 'processing' | 'error' | 'offline';
  healthy: boolean;
  lastPing: number;
  error: string | null;
}

// Analysis Types
export interface AnalysisProgress {
  overall: number;
  stage: 'idle' | 'preparing' | 'processing' | 'finalizing' | 'completed' | 'error';
  details: string;
}

export interface AnalysisResults {
  id: string;
  timestamp: number;
  content: {
    text: string;
    annotations: any[]; // Replace with specific annotation types
    metadata: Record<string, unknown>;
  };
  metrics: {
    processingTime: number;
    tokenCount: number;
    entityCount: number;
  };
}

export interface AnalysisError {
  code: string;
  message: string;
  timestamp: number;
  context?: Record<string, unknown>;
  recoverable: boolean;
}

// Processing Types
export type ProcessingStage =
  | 'idle'
  | 'queued'
  | 'preprocessing'
  | 'analyzing'
  | 'postprocessing'
  | 'completed'
  | 'error';

export interface ProcessingMetrics {
  startTime: number | null;
  endTime: number | null;
  duration: number;
  itemsProcessed: number;
  averageProcessingTime: number;
  errorRate: number;
}

export interface ProcessingError {
  id: string;
  stage: ProcessingStage;
  timestamp: number;
  error: {
    type: string;
    message: string;
    stack?: string;
  };
  context: {
    itemId?: string;
    attempt: number;
    recoverable: boolean;
  };
}

// Health Check Types
export interface ServiceHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: number;
  metrics: {
    latency: number;
    errorRate: number;
    uptime: number;
  };
}

export interface SystemResources {
  cpu: {
    usage: number;
    temperature: number;
  };
  memory: {
    used: number;
    available: number;
    total: number;
  };
  storage: {
    used: number;
    available: number;
    total: number;
  };
}

export type AppDispatch = any; // Will be properly typed when we set up the store
