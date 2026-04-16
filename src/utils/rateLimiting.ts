import { RateLimitError } from '@/utils/errors';

interface RateLimitConfig {
    maxRequests: number;
    windowMs: number;
    errorMessage?: string;
}

export class RateLimiter {
    private requests: Map<string, number[]> = new Map();
    private readonly config: Required<RateLimitConfig>;

    constructor(config: RateLimitConfig) {
        this.config = {
            errorMessage: 'Rate limit exceeded',
            ...config
        };
    }

    check(key: string): boolean {
        const now = Date.now();
        const timestamps = this.requests.get(key) || [];
        const windowStart = now - this.config.windowMs;

        // Remove expired timestamps
        const validTimestamps = timestamps.filter(time => time > windowStart);

        if (validTimestamps.length >= this.config.maxRequests) {
            return false;
        }

        validTimestamps.push(now);
        this.requests.set(key, validTimestamps);
        return true;
    }

    async checkAndThrow(key: string): Promise<void> {
        if (!this.check(key)) {
            throw new RateLimitError(this.config.errorMessage);
        }
    }

    reset(key: string): void {
        this.requests.delete(key);
    }

    resetAll(): void {
        this.requests.clear();
    }

    getRequestCount(key: string): number {
        const timestamps = this.requests.get(key) || [];
        const now = Date.now();
        return timestamps.filter(time => time > now - this.config.windowMs).length;
    }

    getRemainingRequests(key: string): number {
        return Math.max(0, this.config.maxRequests - this.getRequestCount(key));
    }
}

// Create default rate limiters for different purposes
export const apiRateLimiter = new RateLimiter({
    maxRequests: 100,
    windowMs: 60000, // 1 minute
    errorMessage: 'API rate limit exceeded. Please try again later.'
});

export const authRateLimiter = new RateLimiter({
    maxRequests: 5,
    windowMs: 300000, // 5 minutes
    errorMessage: 'Too many authentication attempts. Please try again later.'
}); 