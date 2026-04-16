export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  monitorInterval?: number;
}

export interface CircuitBreaker {
  state: 'closed' | 'open' | 'half-open';
  failureCount: number;
  lastFailureTime: number | null;
  options: CircuitBreakerOptions;

  recordSuccess(): void;
  recordFailure(): void;
  canExecute(): boolean;
  reset(): void;
}

export interface CircuitBreakerMetrics {
  state: 'closed' | 'open' | 'half-open';
  failureCount: number;
  lastFailureTime: number | null;
  uptime: number;
  successRate: number;
}
