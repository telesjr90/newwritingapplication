export { default as PipelineInitializer } from './initialization/PipelineInitializer';
export type { HealthCheckResult, PipelineConfig, ServiceStatus } from './initialization/PipelineInitializer';

export { default as StanzaService } from './stanza/StanzaService';
export type { StanzaAnalysisResult, StanzaConfig } from './stanza/StanzaService';

export { default as FlairService } from './flair/FlairService';
export type { FlairAnalysisResult, FlairConfig } from './flair/FlairService';

export { default as AllenNLPService } from './allennlp/AllenNLPService';
export type {
    AllenNLPAnalysisResult, AllenNLPConfig, ConstituencyResult, CoreferenceResult, DependencyResult,
    QAResult, SRLResult
} from './allennlp/AllenNLPService';

export { default as OllamaService } from './ollama/OllamaService';
export type {
    OllamaConfig, OllamaEmbeddingResponse, OllamaResponse,
    OllamaStreamResponse
} from './ollama/OllamaService';

// Common types for NLP operations
export interface TextSpan {
  text: string;
  start: number;
  end: number;
}

export interface Token extends TextSpan {
  lemma: string;
  pos: string;
}

export interface Entity extends TextSpan {
  type: string;
  confidence?: number;
}

export interface Sentence extends TextSpan {
  sentiment?: number;
  confidence?: number;
}

export interface DependencyRelation {
  governor: number;
  dependent: number;
  relation: string;
}

export interface AnalysisOptions {
  includeDependencies?: boolean;
  includeEntities?: boolean;
  includeSentiment?: boolean;
  batchSize?: number;
  useCache?: boolean;
}

// Pipeline status types
export interface ServiceMetrics {
  memoryUsage: {
    used: number;
    total: number;
  };
  requestCount: number;
  averageLatency: number;
  errorRate: number;
  lastError?: string;
}

export interface PipelineStatus {
  services: {
    [key: string]: {
      status: ServiceStatus;
      metrics: ServiceMetrics;
    };
  };
  totalMemoryUsage: number;
  uptime: number;
  version: string;
}

// Error types
export class NLPServiceError extends Error {
  constructor(
    message: string,
    public readonly service: string,
    public readonly code: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'NLPServiceError';
  }
}

export class PipelineError extends Error {
  constructor(
    message: string,
    public readonly errors: NLPServiceError[]
  ) {
    super(message);
    this.name = 'PipelineError';
  }
}

// Pipeline events
export type PipelineEventType =
  | 'service:status'
  | 'service:error'
  | 'pipeline:ready'
  | 'pipeline:error'
  | 'analysis:complete'
  | 'analysis:error';

export interface PipelineEvent {
  type: PipelineEventType;
  service?: string;
  timestamp: number;
  data?: any;
  error?: Error;
}

// Pipeline configuration validation
export function validatePipelineConfig(config: PipelineConfig): string[] {
  const errors: string[] = [];

  if (!config) {
    errors.push('Pipeline configuration is required');
    return errors;
  }

  // Check if at least one service is enabled
  const hasEnabledService = [
    config.useStanza,
    config.useFlair,
    config.useAllenNLP,
    config.useOllama
  ].some(Boolean);

  if (!hasEnabledService) {
    errors.push('At least one NLP service must be enabled');
  }

  // Validate model paths if services are enabled
  if (config.useStanza && config.modelPaths?.stanza === '') {
    errors.push('Stanza model path is required when Stanza is enabled');
  }

  if (config.useFlair && config.modelPaths?.flair === '') {
    errors.push('Flair model path is required when Flair is enabled');
  }

  if (config.useAllenNLP && config.modelPaths?.allenNLP === '') {
    errors.push('AllenNLP model path is required when AllenNLP is enabled');
  }

  if (config.useOllama && config.modelPaths?.ollama === '') {
    errors.push('Ollama model path is required when Ollama is enabled');
  }

  return errors;
}
