import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface RateLimitConfig {
  enabled: boolean;
  windowMs: number;
  maxRequests: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export class RateLimiter {
  private config: RateLimitConfig;
  private requestMap: Map<string, RateLimitEntry>;
  private cleanupInterval: NodeJS.Timeout;

  constructor(config: RateLimitConfig) {
    this.config = config;
    this.requestMap = new Map();
    this.startCleanupInterval();
  }

  public async checkLimit(request: any): Promise<boolean> {
    if (!this.config.enabled) {
      return true;
    }

    const key = this.generateKey(request);
    const now = Date.now();
    const entry = this.requestMap.get(key);

    if (!entry || now >= entry.resetTime) {
      // First request or window expired
      this.requestMap.set(key, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return true;
    }

    if (entry.count >= this.config.maxRequests) {
      // Rate limit exceeded
      const waitTime = entry.resetTime - now;
      devLogger.warn('Rate limit exceeded', {
        key,
        waitTime,
        currentCount: entry.count,
        maxRequests: this.config.maxRequests,
      });
      
      PerformanceMonitor.recordMetric('rate_limit_exceeded', 1);
      return false;
    }

    // Increment request count
    entry.count++;
    this.requestMap.set(key, entry);
    return true;
  }

  private generateKey(request: any): string {
    // Generate key based on client identifier (IP, API key, user ID, etc.)
    const identifier = request.ip || request.apiKey || request.userId || 'anonymous';
    return `${identifier}:${request.path}`;
  }

  private startCleanupInterval(): void {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  private cleanup(): void {
    const now = Date.now();
    let expiredCount = 0;

    for (const [key, entry] of this.requestMap.entries()) {
      if (now >= entry.resetTime) {
        this.requestMap.delete(key);
        expiredCount++;
      }
    }

    if (expiredCount > 0) {
      devLogger.info('Cleaned up expired rate limit entries', { expiredCount });
      PerformanceMonitor.recordMetric('rate_limit_entries_cleaned', expiredCount);
    }
  }

  public updateConfig(config: Partial<RateLimitConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  public cleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.requestMap.clear();
  }
} 
