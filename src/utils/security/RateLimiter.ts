interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  blockDuration: number;
  whitelistedIPs: string[];
  blacklistedIPs: string[];
}

interface RateLimitInfo {
  requests: number;
  firstRequest: number;
  lastRequest: number;
  blocked?: boolean;
  blockExpires?: number;
}

export class RateLimiter {
  private limits: Map<string, RateLimitInfo>;
  private config: RateLimitConfig;

  constructor(config: Partial<RateLimitConfig> = {}) {
    this.config = {
      windowMs: 60000, // 1 minute
      maxRequests: 100,
      blockDuration: 300000, // 5 minutes
      whitelistedIPs: [],
      blacklistedIPs: [],
      ...config
    };
    this.limits = new Map();
  }

  async checkLimit(
    identifier: string,
    ip: string
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    // Check whitelist/blacklist
    if (this.config.whitelistedIPs.includes(ip)) {
      return { allowed: true, remaining: Infinity, resetTime: 0 };
    }
    if (this.config.blacklistedIPs.includes(ip)) {
      return { allowed: false, remaining: 0, resetTime: Infinity };
    }

    const now = Date.now();
    let info = this.limits.get(identifier);

    // Clean up expired entries
    if (info && now - info.firstRequest > this.config.windowMs) {
      info = undefined;
    }

    // Check if currently blocked
    if (info?.blocked && info.blockExpires && now < info.blockExpires) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: info.blockExpires
      };
    }

    // Initialize or update rate limit info
    if (!info) {
      info = {
        requests: 1,
        firstRequest: now,
        lastRequest: now
      };
      this.limits.set(identifier, info);
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetTime: now + this.config.windowMs
      };
    }

    // Update existing rate limit info
    info.requests++;
    info.lastRequest = now;

    // Check if limit exceeded
    if (info.requests > this.config.maxRequests) {
      info.blocked = true;
      info.blockExpires = now + this.config.blockDuration;
      return {
        allowed: false,
        remaining: 0,
        resetTime: info.blockExpires
      };
    }

    return {
      allowed: true,
      remaining: this.config.maxRequests - info.requests,
      resetTime: info.firstRequest + this.config.windowMs
    };
  }

  async throttle<T>(
    identifier: string,
    ip: string,
    action: () => Promise<T>
  ): Promise<T> {
    const check = await this.checkLimit(identifier, ip);
    if (!check.allowed) {
      throw new Error(`Rate limit exceeded. Try again in ${
        Math.ceil((check.resetTime - Date.now()) / 1000)
      } seconds`);
    }
    return action();
  }

  clearExpiredLimits(): void {
    const now = Date.now();
    for (const [id, info] of this.limits) {
      if (now - info.firstRequest > this.config.windowMs) {
        this.limits.delete(id);
      }
    }
  }

  blockIP(ip: string): void {
    if (!this.config.blacklistedIPs.includes(ip)) {
      this.config.blacklistedIPs.push(ip);
    }
  }

  unblockIP(ip: string): void {
    const index = this.config.blacklistedIPs.indexOf(ip);
    if (index !== -1) {
      this.config.blacklistedIPs.splice(index, 1);
    }
  }

  whitelistIP(ip: string): void {
    if (!this.config.whitelistedIPs.includes(ip)) {
      this.config.whitelistedIPs.push(ip);
    }
  }

  removeFromWhitelist(ip: string): void {
    const index = this.config.whitelistedIPs.indexOf(ip);
    if (index !== -1) {
      this.config.whitelistedIPs.splice(index, 1);
    }
  }

  getRateLimitInfo(identifier: string): RateLimitInfo | undefined {
    return this.limits.get(identifier);
  }

  dispose(): void {
    this.limits.clear();
  }
} 