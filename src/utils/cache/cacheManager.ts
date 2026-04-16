import Redis from 'ioredis';
import { z } from 'zod';

export interface CacheConfig {
  host: string;
  port: number;
  password?: string;
  ttl: number;
  prefix: string;
}

const CacheConfigSchema = z.object({
  host: z.string(),
  port: z.number(),
  password: z.string().optional(),
  ttl: z.number().min(0),
  prefix: z.string()
});

export class CacheError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'CacheError';
  }
}

export class CacheManager {
  private redis: Redis;
  private readonly ttl: number;
  private readonly prefix: string;

  constructor(config: CacheConfig) {
    try {
      const validatedConfig = CacheConfigSchema.parse(config);
      this.ttl = validatedConfig.ttl;
      this.prefix = validatedConfig.prefix;
      
      this.redis = new Redis({
        host: validatedConfig.host,
        port: validatedConfig.port,
        password: validatedConfig.password,
        retryStrategy: (times: number) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3
      });

      this.redis.on('error', (error) => {
        console.error('Redis connection error:', error);
      });
    } catch (error) {
      throw new CacheError('Failed to initialize cache manager', error);
    }
  }

  private getKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const fullKey = this.getKey(key);
      const value = await this.redis.get(fullKey);
      
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      throw new CacheError(`Failed to get cache value for key: ${key}`, error);
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      const fullKey = this.getKey(key);
      const serializedValue = JSON.stringify(value);
      const expiry = ttl || this.ttl;

      await this.redis.set(fullKey, serializedValue, 'EX', expiry);
    } catch (error) {
      throw new CacheError(`Failed to set cache value for key: ${key}`, error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      const fullKey = this.getKey(key);
      await this.redis.del(fullKey);
    } catch (error) {
      throw new CacheError(`Failed to delete cache value for key: ${key}`, error);
    }
  }

  async has(key: string): Promise<boolean> {
    try {
      const fullKey = this.getKey(key);
      const exists = await this.redis.exists(fullKey);
      return exists === 1;
    } catch (error) {
      throw new CacheError(`Failed to check cache key existence: ${key}`, error);
    }
  }

  async clear(): Promise<void> {
    try {
      const pattern = this.getKey('*');
      const keys = await this.redis.keys(pattern);
      
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      throw new CacheError('Failed to clear cache', error);
    }
  }

  async getMultiple<T>(keys: string[]): Promise<(T | null)[]> {
    try {
      const fullKeys = keys.map(key => this.getKey(key));
      const values = await this.redis.mget(...fullKeys);
      
      return values.map(value => value ? JSON.parse(value) as T : null);
    } catch (error) {
      throw new CacheError('Failed to get multiple cache values', error);
    }
  }

  async setMultiple<T>(entries: { key: string; value: T; ttl?: number }[]): Promise<void> {
    try {
      const pipeline = this.redis.pipeline();
      
      for (const { key, value, ttl } of entries) {
        const fullKey = this.getKey(key);
        const serializedValue = JSON.stringify(value);
        const expiry = ttl || this.ttl;
        
        pipeline.set(fullKey, serializedValue, 'EX', expiry);
      }

      await pipeline.exec();
    } catch (error) {
      throw new CacheError('Failed to set multiple cache values', error);
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.redis.quit();
    } catch (error) {
      throw new CacheError('Failed to disconnect from cache', error);
    }
  }
} 