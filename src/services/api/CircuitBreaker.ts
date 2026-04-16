import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeout: number;
  halfOpenRequests: number;
}

type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export class CircuitBreaker {
  private config: CircuitBreakerConfig;
  private state: CircuitState;
  private failureCount: number;
  private lastFailureTime: number;
  private successCount: number;
  private halfOpenRequestCount: number;
  private totalRequests: number;
  private successfulRequests: number;
  private resetTimer: NodeJS.Timeout | null;

  constructor(config: CircuitBreakerConfig) {
    this.config = config;
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.lastFailureTime = 0;
    this.successCount = 0;
    this.halfOpenRequestCount = 0;
    this.totalRequests = 0;
    this.successfulRequests = 0;
    this.resetTimer = null;
  }

  public isAllowed(): boolean {
    this.totalRequests++;

    switch (this.state) {
      case 'CLOSED':
        return true;

      case 'OPEN':
        if (this.shouldAttemptReset()) {
          this.transitionToHalfOpen();
          return true;
        }
        return false;

      case 'HALF_OPEN':
        return this.halfOpenRequestCount < this.config.halfOpenRequests;

      default:
        return false;
    }
  }

  public recordSuccess(): void {
    this.successfulRequests++;

    switch (this.state) {
      case 'CLOSED':
        // Reset failure count on success in closed state
        this.failureCount = 0;
        break;

      case 'HALF_OPEN':
        this.successCount++;
        this.halfOpenRequestCount++;

        // If enough successes in half-open state, close the circuit
        if (this.successCount >= this.config.halfOpenRequests) {
          this.transitionToClosed();
        }
        break;
    }

    this.recordMetrics();
  }

  public recordFailure(): void {
    switch (this.state) {
      case 'CLOSED':
        this.failureCount++;
        this.lastFailureTime = Date.now();

        // If failure threshold reached, open the circuit
        if (this.failureCount >= this.config.failureThreshold) {
          this.transitionToOpen();
        }
        break;

      case 'HALF_OPEN':
        this.halfOpenRequestCount++;
        // Any failure in half-open state opens the circuit
        this.transitionToOpen();
        break;
    }

    this.recordMetrics();
  }

  private shouldAttemptReset(): boolean {
    return Date.now() - this.lastFailureTime >= this.config.resetTimeout;
  }

  private transitionToOpen(): void {
    if (this.state !== 'OPEN') {
      this.state = 'OPEN';
      this.lastFailureTime = Date.now();

      // Schedule reset timeout
      this.resetTimer = setTimeout(() => {
        if (this.state === 'OPEN') {
          this.transitionToHalfOpen();
        }
      }, this.config.resetTimeout);

      devLogger.warn('Circuit breaker opened', {
        failureCount: this.failureCount,
        failureThreshold: this.config.failureThreshold,
      });

      PerformanceMonitor.recordMetric('circuit_breaker_opened', 1);
    }
  }

  private transitionToHalfOpen(): void {
    this.state = 'HALF_OPEN';
    this.successCount = 0;
    this.halfOpenRequestCount = 0;

    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }

    devLogger.info('Circuit breaker half-opened');
    PerformanceMonitor.recordMetric('circuit_breaker_half_opened', 1);
  }

  private transitionToClosed(): void {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.halfOpenRequestCount = 0;

    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }

    devLogger.info('Circuit breaker closed');
    PerformanceMonitor.recordMetric('circuit_breaker_closed', 1);
  }

  private recordMetrics(): void {
    // Record state metrics
    PerformanceMonitor.recordMetric('circuit_breaker_state', 
      this.state === 'CLOSED' ? 0 : this.state === 'HALF_OPEN' ? 1 : 2
    );

    // Record failure metrics
    PerformanceMonitor.recordMetric('circuit_breaker_failure_count', this.failureCount);
    PerformanceMonitor.recordMetric('circuit_breaker_failure_rate', 
      this.getFailureRate()
    );

    // Record request metrics
    PerformanceMonitor.recordMetric('circuit_breaker_total_requests', this.totalRequests);
    PerformanceMonitor.recordMetric('circuit_breaker_success_rate',
      this.successfulRequests / this.totalRequests
    );
  }

  public getState(): CircuitState {
    return this.state;
  }

  public getFailureRate(): number {
    if (this.totalRequests === 0) {
      return 0;
    }
    return (this.totalRequests - this.successfulRequests) / this.totalRequests;
  }

  public updateConfig(config: Partial<CircuitBreakerConfig>): void {
    const oldConfig = this.config;
    this.config = {
      ...this.config,
      ...config,
    };

    // If in open state and reset timeout changed, reschedule reset
    if (this.state === 'OPEN' && 
        config.resetTimeout !== undefined && 
        config.resetTimeout !== oldConfig.resetTimeout) {
      if (this.resetTimer) {
        clearTimeout(this.resetTimer);
      }
      this.resetTimer = setTimeout(() => {
        if (this.state === 'OPEN') {
          this.transitionToHalfOpen();
        }
      }, this.config.resetTimeout);
    }

    devLogger.info('Circuit breaker configuration updated', {
      oldConfig,
      newConfig: this.config,
    });
  }

  public cleanup(): void {
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }
} 
