export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  halfOpenMaxCalls: number;
}

export class CircuitBreaker {
  constructor(options: CircuitBreakerOptions);
  execute<T>(fn: () => Promise<T>): Promise<T>;
  reset(): void;
  getState(): 'closed' | 'open' | 'half-open';
} 