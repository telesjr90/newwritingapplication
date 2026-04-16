import type { HealthCheckResult } from '@/services/nlp/allennlp/initialization/PipelineInitializer';

export interface AllenNLPConfig {
  modelPath?: string;
  modelType?: 'srl' | 'coref' | 'constituency' | 'dependency' | 'qa';
  batchSize?: number;
  useGPU?: boolean;
}

export interface SRLResult {
  verbs: Array<{
    verb: string;
    description: string;
    tags: string[];
  }>;
  words: string[];
}

export interface CoreferenceResult {
  clusters: Array<Array<[number, number]>>;
  document: string[];
  predicted_antecedents: number[];
}

export interface ConstituencyResult {
  trees: string[];
  tokens: string[];
}

export interface DependencyResult {
  words: string[];
  pos: string[];
  predicted_heads: number[];
  predicted_dependencies: string[];
}

export interface QAResult {
  best_span_str: string;
  best_span: [number, number];
  probability: number;
  start_logits: number[];
  end_logits: number[];
}

export type AllenNLPAnalysisResult = {
  srl?: SRLResult;
  coref?: CoreferenceResult;
  constituency?: ConstituencyResult;
  dependency?: DependencyResult;
  qa?: QAResult;
};

export class AllenNLPService {
  private static instance: AllenNLPService;
  private isInitialized: boolean = false;
  private baseUrl: string = 'http://localhost:8000/nlp/allennlp';
  private currentConfig: AllenNLPConfig | null = null;

  private constructor() {}

  public static getInstance(): AllenNLPService {
    if (!AllenNLPService.instance) {
      AllenNLPService.instance = new AllenNLPService();
    }
    return AllenNLPService.instance;
  }

  public async initialize(config: AllenNLPConfig): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`AllenNLP initialization failed: ${response.statusText}`);
      }

      this.isInitialized = true;
      this.currentConfig = config;
    } catch (error) {
      console.error('Failed to initialize AllenNLP:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to initialize AllenNLP');
    }
  }

  public async healthCheck(): Promise<HealthCheckResult> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);

      if (!response.ok) {
        throw new Error(`Health check failed: ${response.statusText}`);
      }

      return {
        status: 'ready',
        message: 'AllenNLP service is healthy',
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Health check failed',
        timestamp: Date.now()
      };
    }
  }

  public async analyze(text: string, context?: string): Promise<AllenNLPAnalysisResult> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('AllenNLP service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          context,
          modelType: this.currentConfig.modelType
        })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('AllenNLP analysis failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Analysis failed');
    }
  }

  public async analyzeBatch(texts: string[], contexts?: string[]): Promise<AllenNLPAnalysisResult[]> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('AllenNLP service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texts,
          contexts,
          modelType: this.currentConfig.modelType,
          batchSize: this.currentConfig.batchSize
        })
      });

      if (!response.ok) {
        throw new Error(`Batch analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('AllenNLP batch analysis failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Batch analysis failed');
    }
  }

  public async shutdown(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    try {
      const response = await fetch(`${this.baseUrl}/shutdown`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error(`Shutdown failed: ${response.statusText}`);
      }

      this.isInitialized = false;
      this.currentConfig = null;
    } catch (error) {
      console.error('Failed to shutdown AllenNLP service:', error);
      throw new Error(error instanceof Error ? error.message : 'Shutdown failed');
    }
  }

  public async clearCache(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    try {
      const response = await fetch(`${this.baseUrl}/clear-cache`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error(`Cache clearing failed: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Failed to clear AllenNLP cache:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to clear cache');
    }
  }

  public async getMemoryUsage(): Promise<{ used: number; total: number }> {
    try {
      const response = await fetch(`${this.baseUrl}/memory-usage`);

      if (!response.ok) {
        throw new Error(`Failed to get memory usage: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to get AllenNLP memory usage:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get memory usage');
    }
  }

  public async changeModel(modelType: AllenNLPConfig['modelType']): Promise<void> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('AllenNLP service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/change-model`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelType })
      });

      if (!response.ok) {
        throw new Error(`Model change failed: ${response.statusText}`);
      }

      this.currentConfig.modelType = modelType;
    } catch (error) {
      console.error('Failed to change AllenNLP model:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to change model');
    }
  }
}

export default AllenNLPService;
