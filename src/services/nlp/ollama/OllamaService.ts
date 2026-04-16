import type { HealthCheckResult } from '@/services/nlp/ollama/initialization/PipelineInitializer';

export interface OllamaConfig {
  modelName: string;
  contextWindow?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  repeatPenalty?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
  stopSequences?: string[];
  maxTokens?: number;
}

export interface OllamaResponse {
  text: string;
  tokens: number;
  logProbs?: number[];
  metadata?: {
    model: string;
    totalTime: number;
    loadTime: number;
    promptEvalTime: number;
    evalTime: number;
  };
}

export interface OllamaStreamResponse extends OllamaResponse {
  done: boolean;
}

export interface OllamaEmbeddingResponse {
  embedding: number[];
  tokenCount: number;
}

export class OllamaService {
  private static instance: OllamaService;
  private isInitialized: boolean = false;
  private baseUrl: string = 'http://localhost:8000/nlp/ollama';
  private currentConfig: OllamaConfig | null = null;
  private abortController: AbortController | null = null;

  private constructor() {}

  public static getInstance(): OllamaService {
    if (!OllamaService.instance) {
      OllamaService.instance = new OllamaService();
    }
    return OllamaService.instance;
  }

  public async initialize(config: OllamaConfig): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`Ollama initialization failed: ${response.statusText}`);
      }

      this.isInitialized = true;
      this.currentConfig = config;
    } catch (error) {
      console.error('Failed to initialize Ollama:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to initialize Ollama');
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
        message: 'Ollama service is healthy',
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

  public async generate(
    prompt: string,
    options?: Partial<OllamaConfig>
  ): Promise<OllamaResponse> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Ollama service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          ...this.currentConfig,
          ...options
        })
      });

      if (!response.ok) {
        throw new Error(`Generation failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ollama generation failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Generation failed');
    }
  }

  public async *generateStream(
    prompt: string,
    options?: Partial<OllamaConfig>
  ): AsyncGenerator<OllamaStreamResponse> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Ollama service is not initialized');
    }

    this.abortController = new AbortController();

    try {
      const response = await fetch(`${this.baseUrl}/generate-stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          ...this.currentConfig,
          ...options
        }),
        signal: this.abortController.signal
      });

      if (!response.ok) {
        throw new Error(`Stream generation failed: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Failed to get stream reader');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) {break;}

        const chunk = new TextDecoder().decode(value);
        const lines = chunk.split('\n').filter(Boolean);

        for (const line of lines) {
          const data = JSON.parse(line) as OllamaStreamResponse;
          yield data;
          if (data.done) {break;}
        }
      }
    } catch (error) {
      console.error('Ollama stream generation failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Stream generation failed');
    } finally {
      this.abortController = null;
    }
  }

  public async getEmbeddings(text: string): Promise<OllamaEmbeddingResponse> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Ollama service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          model: this.currentConfig.modelName
        })
      });

      if (!response.ok) {
        throw new Error(`Embedding generation failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ollama embedding generation failed:', error);
      throw new Error(error instanceof Error ? error.message : 'Embedding generation failed');
    }
  }

  public stopGeneration(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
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
      console.error('Failed to shutdown Ollama service:', error);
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
      console.error('Failed to clear Ollama cache:', error);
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
      console.error('Failed to get Ollama memory usage:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get memory usage');
    }
  }

  public async updateConfig(config: Partial<OllamaConfig>): Promise<void> {
    if (!this.isInitialized || !this.currentConfig) {
      throw new Error('Ollama service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/update-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`Config update failed: ${response.statusText}`);
      }

      this.currentConfig = {
        ...this.currentConfig,
        ...config
      };
    } catch (error) {
      console.error('Failed to update Ollama config:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to update config');
    }
  }
}

export default OllamaService;
