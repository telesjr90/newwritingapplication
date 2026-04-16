import Redis from 'ioredis';
import { z } from 'zod';
import { performanceMonitor } from '@/utils/cache/performance/monitor';

export interface RedisQueryCacheConfig {
  host: string;
  port: number;
  password?: string;
  ttl: number;
  prefix: string;
  maxSize?: number;
}

const RedisQueryCacheConfigSchema = z.object({
  host: z.string(),
  port: z.number(),
  password: z.string().optional(),
  ttl: z.number().min(0),
  prefix: z.string(),
  maxSize: z.number().optional()
});

export class RedisQueryCache {
  private redis: Redis;
  private config: RedisQueryCacheConfig;

  constructor(config: RedisQueryCacheConfig) {
    this.config = RedisQueryCacheConfigSchema.parse(config);
    this.redis = new Redis({
      host: this.config.host,
      port: this.config.port,
      password: this.config.password,
    });
  }

  private getKey(queryId: string): string {
    return `${this.config.prefix}:query:${queryId}`;
  }

  public async get<T>(queryId: string): Promise<T | null> {
    performanceMonitor.mark('redis-query-cache-get-start');
    try {
      const key = this.getKey(queryId);
      const value = await this.redis.get(key);
      
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      console.error('Redis query cache get error:', error);
      return null;
    } finally {
      performanceMonitor.mark('redis-query-cache-get-end');
      performanceMonitor.measure(
        'redis-query-cache-get',
        'redis-query-cache-get-start',
        'redis-query-cache-get-end'
      );
    }
  }

  public async set<T>(queryId: string, value: T): Promise<void> {
    performanceMonitor.mark('redis-query-cache-set-start');
    try {
      const key = this.getKey(queryId);
      await this.redis.setex(
        key,
        this.config.ttl,
        JSON.stringify(value)
      );
    } catch (error) {
      console.error('Redis query cache set error:', error);
    } finally {
      performanceMonitor.mark('redis-query-cache-set-end');
      performanceMonitor.measure(
        'redis-query-cache-set',
        'redis-query-cache-set-start',
        'redis-query-cache-set-end'
      );
    }
  }

  public async invalidate(queryId: string): Promise<void> {
    try {
      const key = this.getKey(queryId);
      await this.redis.del(key);
    } catch (error) {
      console.error('Redis query cache invalidate error:', error);
    }
  }

  public async clear(): Promise<void> {
    try {
      const pattern = `${this.config.prefix}:query:*`;
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      console.error('Redis query cache clear error:', error);
    }
  }

  public async getStats(): Promise<{
    size: number;
    memory: number;
    hitRate: number;
  }> {
    try {
      const pattern = `${this.config.prefix}:query:*`;
      const keys = await this.redis.keys(pattern);
      const info = await this.redis.info('stats');
      
      // Parse Redis INFO command output
      const keyspace_hits = parseInt(info.match(/keyspace_hits:(\d+)/)?.[1] || '0');
      const keyspace_misses = parseInt(info.match(/keyspace_misses:(\d+)/)?.[1] || '0');
      const used_memory = parseInt(info.match(/used_memory:(\d+)/)?.[1] || '0');

      return {
        size: keys.length,
        memory: used_memory,
        hitRate: keyspace_hits / (keyspace_hits + keyspace_misses) || 0
      };
    } catch (error) {
      console.error('Redis query cache stats error:', error);
      return {
        size: 0,
        memory: 0,
        hitRate: 0
      };
    }
  }

  public async shutdown(): Promise<void> {
    await this.redis.quit();
  }
} 
