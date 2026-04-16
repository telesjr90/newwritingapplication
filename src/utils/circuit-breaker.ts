import { logger } from '@/utils/logging/config';

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  halfOpenMaxCalls: number;
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private halfOpenCalls: number = 0;

  constructor(
    private readonly options: CircuitBreakerOptions = {
      failureThreshold: 5,
      resetTimeout: 60000, // 1 minute
      halfOpenMaxCalls: 3,
    }
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.isOpen()) {
      if (this.shouldResetCircuit()) {
        this.transitionToHalfOpen();
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    if (this.isHalfOpen() && this.halfOpenCalls >= this.options.halfOpenMaxCalls) {
      throw new Error('Circuit breaker is HALF_OPEN and at max calls');
    }

    try {
      if (this.isHalfOpen()) {
        this.halfOpenCalls++;
      }

      const result = await operation();

      if (this.isHalfOpen()) {
        this.transitionToClosed();
      }

      return result;
    } catch (error) {
      this.handleFailure();
      throw error;
    }
  }

  private handleFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.options.failureThreshold) {
      this.transitionToOpen();
    }

    logger.warn('Circuit breaker failure', {
      state: this.state,
      failureCount: this.failureCount,
      threshold: this.options.failureThreshold,
    });
  }

  private transitionToOpen(): void {
    if (this.state !== CircuitState.OPEN) {
      this.state = CircuitState.OPEN;
      logger.info('Circuit breaker opened', {
        failureCount: this.failureCount,
        lastFailureTime: this.lastFailureTime,
      });
    }
  }

  private transitionToHalfOpen(): void {
    this.state = CircuitState.HALF_OPEN;
    this.halfOpenCalls = 0;
    logger.info('Circuit breaker half-opened');
  }

  private transitionToClosed(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.halfOpenCalls = 0;
    logger.info('Circuit breaker closed');
  }

  private isOpen(): boolean {
    return this.state === CircuitState.OPEN;
  }

  private isHalfOpen(): boolean {
    return this.state === CircuitState.HALF_OPEN;
  }

  private shouldResetCircuit(): boolean {
    const now = Date.now();
    return now - this.lastFailureTime >= this.options.resetTimeout;
  }

  getState(): CircuitState {
    return this.state;
  }

  getMetrics() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      lastFailureTime: this.lastFailureTime,
      halfOpenCalls: this.halfOpenCalls,
    };
  }
} 
