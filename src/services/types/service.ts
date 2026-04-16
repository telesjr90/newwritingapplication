import type { editor } from 'monaco-editor';

export interface ServiceConfig {
  storage?: {
    useIndexedDB?: boolean;
    prefix?: string;
    version?: number;
  };
  editor?: {
    theme?: editor.IStandaloneThemeData;
    options?: editor.IStandaloneEditorConstructionOptions;
    language?: string;
  };
  errorTracking?: {
    enabled?: boolean;
    sampleRate?: number;
    ignorePatterns?: string[];
  };
  performance?: {
    enabled?: boolean;
    longTaskThreshold?: number;
    resourceTiming?: boolean;
    navigationTiming?: boolean;
  };
}

export interface ServiceHealthResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  message?: string;
  details?: Record<string, unknown>;
}

export interface ServiceLifecycle {
  initialize(config?: ServiceConfig): Promise<void>;
  dispose(): Promise<void>;
  getHealth(): Promise<ServiceHealthResult>;
}

export interface ServiceFactory<T extends ServiceLifecycle> {
  create(config?: ServiceConfig): T;
  getInstance(): T;
}

export class ServiceError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}

export const createServiceFactory = <T extends ServiceLifecycle>(
  createInstance: (config?: ServiceConfig) => T
): ServiceFactory<T> => {
  let instance: T | null = null;

  return {
    create: (config?: ServiceConfig) => createInstance(config),
    getInstance: () => {
      if (!instance) {
        instance = createInstance();
      }
      return instance;
    },
  };
};
