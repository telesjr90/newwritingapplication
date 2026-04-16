declare module 'integration' {
  export interface IntegrationConfig {
    endpoint: string;
    apiKey?: string;
    timeout?: number;
    retryAttempts?: number;
  }

  export interface IntegrationResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    statusCode?: number;
  }

  export interface IntegrationService {
    initialize(config: IntegrationConfig): Promise<void>;
    connect(): Promise<boolean>;
    disconnect(): Promise<void>;
    isConnected(): boolean;
    execute<T>(action: string, params?: any): Promise<IntegrationResponse<T>>;
  }

  export class Integration implements IntegrationService {
    constructor(config?: IntegrationConfig);
    initialize(config: IntegrationConfig): Promise<void>;
    connect(): Promise<boolean>;
    disconnect(): Promise<void>;
    isConnected(): boolean;
    execute<T>(action: string, params?: any): Promise<IntegrationResponse<T>>;
  }
}
