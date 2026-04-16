import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface TokenBucketConfig {
  capacity: number;
  refillRate: number;
  refillInterval: number;
}

export class TokenBucket {
  private config: TokenBucketConfig;
  private tokens: number;
  private lastRefillTime: number;
  private refillInterval: NodeJS.Timeout;

  constructor(config: TokenBucketConfig) {
    this.config = config;
    this.tokens = config.capacity;
    this.lastRefillTime = Date.now();
    this.startRefillInterval();
  }

  public async tryConsume(): Promise<boolean> {
    this.refillTokens();

    if (this.tokens >= 1) {
      this.tokens--;
      PerformanceMonitor.recordMetric('tokens_consumed', 1);
      return true;
    }

    PerformanceMonitor.recordMetric('rate_limit_exceeded', 1);
    return false;
  }

  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefillTime;
    const tokensToAdd = Math.floor(
      (timePassed * this.config.refillRate) / 1000
    );

    if (tokensToAdd > 0) {
      this.tokens = Math.min(
        this.config.capacity,
        this.tokens + tokensToAdd
      );
      this.lastRefillTime = now;

      PerformanceMonitor.recordMetric('tokens_refilled', tokensToAdd);
      PerformanceMonitor.recordMetric('current_tokens', this.tokens);
    }
  }

  private startRefillInterval(): void {
    this.refillInterval = setInterval(() => {
      this.refillTokens();
    }, this.config.refillInterval);
  }

  public getAvailableTokens(): number {
    this.refillTokens();
    return this.tokens;
  }

  public updateConfig(config: Partial<TokenBucketConfig>): void {
    const oldConfig = this.config;
    this.config = {
      ...this.config,
      ...config,
    };

    // Adjust current tokens if capacity changed
    if (config.capacity !== undefined && config.capacity < this.tokens) {
      this.tokens = config.capacity;
    }

    // Restart refill interval if interval changed
    if (config.refillInterval !== oldConfig.refillInterval) {
      clearInterval(this.refillInterval);
      this.startRefillInterval();
    }

    devLogger.info('Token bucket configuration updated', {
      oldConfig,
      newConfig: this.config,
    });
  }

  public cleanup(): void {
    if (this.refillInterval) {
      clearInterval(this.refillInterval);
    }
  }
} 
