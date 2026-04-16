import { atom } from 'recoil';

// Types for pipeline status and health
export type ServiceStatus = 'initializing' | 'ready' | 'error' | 'offline';
export type HealthCheckResult = {
  status: ServiceStatus;
  message: string;
  timestamp: number;
};

// Service health state atoms
export const stanzaHealthState = atom<HealthCheckResult>({
  key: 'stanzaHealth',
  default: { status: 'offline', message: 'Not initialized', timestamp: Date.now() }
});

export const flairHealthState = atom<HealthCheckResult>({
  key: 'flairHealth',
  default: { status: 'offline', message: 'Not initialized', timestamp: Date.now() }
});

export const allenNLPHealthState = atom<HealthCheckResult>({
  key: 'allenNLPHealth',
  default: { status: 'offline', message: 'Not initialized', timestamp: Date.now() }
});

export const ollamaHealthState = atom<HealthCheckResult>({
  key: 'ollamaHealth',
  default: { status: 'offline', message: 'Not initialized', timestamp: Date.now() }
});

// Pipeline configuration type
export interface PipelineConfig {
  useStanza: boolean;
  useFlair: boolean;
  useAllenNLP: boolean;
  useOllama: boolean;
  modelPaths?: {
    stanza?: string;
    flair?: string;
    allenNLP?: string;
    ollama?: string;
  };
}

export class PipelineInitializer {
  private static instance: PipelineInitializer;
  private worker: Worker | null = null;
  private config: PipelineConfig;

  private constructor(config: PipelineConfig) {
    this.config = config;
  }

  public static getInstance(config: PipelineConfig): PipelineInitializer {
    if (!PipelineInitializer.instance) {
      PipelineInitializer.instance = new PipelineInitializer(config);
    }
    return PipelineInitializer.instance;
  }

  public async initialize(): Promise<void> {
    try {
      console.log('Initializing NLP Pipeline...');

      // Create Web Worker for non-blocking initialization
      this.worker = new Worker(new URL('./workers/nlp.worker.ts', import.meta.url), {
        type: 'module'
      });

      // Set up worker message handling
      this.worker.onmessage = this.handleWorkerMessage.bind(this);
      this.worker.onerror = this.handleWorkerError.bind(this);

      // Start initialization sequence
      this.worker.postMessage({
        type: 'INITIALIZE',
        config: this.config
      });

    } catch (error) {
      console.error('Failed to initialize NLP Pipeline:', error);
      throw new Error('Pipeline initialization failed');
    }
  }

  private handleWorkerMessage(event: MessageEvent): void {
    const { type, data } = event.data;

    switch (type) {
      case 'SERVICE_STATUS':
        this.updateServiceStatus(data.service, data.status);
        break;
      case 'INITIALIZATION_COMPLETE':
        console.log('NLP Pipeline initialization complete');
        break;
      case 'INITIALIZATION_ERROR':
        console.error('NLP Pipeline initialization error:', data.error);
        break;
    }
  }

  private handleWorkerError(error: ErrorEvent): void {
    console.error('NLP Worker error:', error);
    // Update all services to error state
    this.updateAllServicesStatus('error');
  }

  private updateServiceStatus(service: string, status: HealthCheckResult): void {
    // Update Recoil atoms based on service
    switch (service) {
      case 'stanza':
        stanzaHealthState.value = status;
        break;
      case 'flair':
        flairHealthState.value = status;
        break;
      case 'allenNLP':
        allenNLPHealthState.value = status;
        break;
      case 'ollama':
        ollamaHealthState.value = status;
        break;
    }
  }

  private updateAllServicesStatus(status: ServiceStatus): void {
    const timestamp = Date.now();
    const healthResult: HealthCheckResult = {
      status,
      message: status === 'error' ? 'Worker error occurred' : 'Status updated',
      timestamp
    };

    stanzaHealthState.value = healthResult;
    flairHealthState.value = healthResult;
    allenNLPHealthState.value = healthResult;
    ollamaHealthState.value = healthResult;
  }

  public async healthCheck(): Promise<Record<string, HealthCheckResult>> {
    return {
      stanza: stanzaHealthState.value,
      flair: flairHealthState.value,
      allenNLP: allenNLPHealthState.value,
      ollama: ollamaHealthState.value
    };
  }

  public cleanup(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.updateAllServicesStatus('offline');
  }
}

export default PipelineInitializer;
