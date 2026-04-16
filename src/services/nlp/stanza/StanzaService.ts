import type { HealthCheckResult } from '@/services/nlp/stanza/initialization/PipelineInitializer';

export interface StanzaConfig {
  modelPath?: string;
  processors?: string[];
  language?: string;
}

export interface StanzaAnalysisResult {
  tokens: Array<{
    text: string;
    lemma: string;
    pos: string;
    start: number;
    end: number;
  }>;
  sentences: Array<{
    text: string;
    start: number;
    end: number;
  }>;
  entities: Array<{
    text: string;
    type: string;
    start: number;
    end: number;
  }>;
  dependencies: Array<{
    governor: number;
    dependent: number;
    relation: string;
  }>;
}

export class StanzaService {
  private static instance: StanzaService;
  private isInitialized: boolean = false;
  private baseUrl: string = 'http://localhost:8000/nlp/stanza';

  private constructor() {}

  public static getInstance(): StanzaService {
    if (!StanzaService.instance) {
      StanzaService.instance = new StanzaService();
    }
    return StanzaService.instance;
  }

  public async initialize(config: StanzaConfig): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error(`Stanza initialization failed: ${response.statusText}`);
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize Stanza:', error);
      throw error;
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
        message: 'Stanza service is healthy',
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message,
        timestamp: Date.now()
      };
    }
  }

  public async analyze(text: string): Promise<StanzaAnalysisResult> {
    if (!this.isInitialized) {
      throw new Error('Stanza service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Stanza analysis failed:', error);
      throw error;
    }
  }

  public async analyzeBatch(texts: string[]): Promise<StanzaAnalysisResult[]> {
    if (!this.isInitialized) {
      throw new Error('Stanza service is not initialized');
    }

    try {
      const response = await fetch(`${this.baseUrl}/analyze-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts })
      });

      if (!response.ok) {
        throw new Error(`Batch analysis failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Stanza batch analysis failed:', error);
      throw error;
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
    } catch (error) {
      console.error('Failed to shutdown Stanza service:', error);
      throw error;
    }
  }

  // Memory management utilities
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
      console.error('Failed to clear Stanza cache:', error);
      throw error;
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
      console.error('Failed to get Stanza memory usage:', error);
      throw error;
    }
  }
}

export default StanzaService;
