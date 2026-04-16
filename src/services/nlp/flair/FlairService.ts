import type { HealthCheckResult } from '@/services/nlp/flair/initialization/PipelineInitializer';

export interface FlairConfig {
  modelPath?: string;
  taskType?: 'ner' | 'pos' | 'sentiment' | 'text-classification';
  language?: string;
  batchSize?: number;
}

export interface FlairAnalysisResult {
  entities?: Array<{
    text: string;
    type: string;
    confidence: number;
    start: number;
    end: number;
  }>;
  sentiment?: {
    label: string;
    score: number;
  };
  classification?: {
    label: string;
    confidence: number;
  };
  pos?: Array<{
    text: string;
    tag: string;
    confidence: number;
    start: number;
    end: number;
  }>;
}

export class FlairService {
  private static instance: FlairService;
  private isInitialized: boolean = false;
  private baseUrl: string = 'http://localhost:8000/nlp/flair';
  private currentConfig: FlairConfig | null = null;

  private constructor() {}

  public static getInstance(): FlairService {
    if (!FlairService.instance) {
      FlairService.instance = new FlairService();
    }
    return FlairService.instance;
  }

  public async initialize(config: FlairConfig): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`Flair initialization failed: ${response.statusText}`);
      }

      this.isInitialized = true;
      this.currentConfig = config;
    } catch (error) {
      console.error('Failed to initialize Flair:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to initialize Flair');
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
        message: 'Flair service is healthy',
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

  public async analyze(text: string): Promise<FlairAnalysisResult> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Flair service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          taskType: this.currentConfig.taskType
        })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Flair analysis failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Analysis failed');
    }
  }

  public async analyzeBatch(texts: string[]): Promise<FlairAnalysisResult[]> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Flair service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texts,
          taskType: this.currentConfig.taskType,
          batchSize: this.currentConfig.batchSize
        })
      });

      if (!response.ok) {
        throw new Error(`Batch analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Flair batch analysis failed:', error);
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
      console.error('Failed to shutdown Flair service:', error);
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
      console.error('Failed to clear Flair cache:', error);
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
      console.error('Failed to get Flair memory usage:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get memory usage');
    }
  }

  public async changeTask(taskType: FlairConfig['taskType']): Promise<void> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Flair service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/change-task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType })
      });

      if (!response.ok) {
        throw new Error(`Task change failed: ${response.statusText}`);
      }

      this.currentConfig.taskType = taskType;
    } catch (error) {
      console.error('Failed to change Flair task:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to change task');
    }
  }
}

export default FlairService;
