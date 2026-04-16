import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';
import { QueryCache } from '@/services/api/database/QueryCache';
import { RateLimiter } from '@/services/api/RateLimiter';
import { ConnectionPool } from '@/services/api/ConnectionPool';
import { GraphQLBatcher } from '@/services/api/GraphQLBatcher';
import * as zlib from 'zlib';

export interface ApiPerformanceConfig {
  caching: {
    enabled: boolean;
    ttl: number; // Time to live in seconds
    maxSize: number; // Maximum cache size in MB
  };
  compression: {
    enabled: boolean;
    level: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
    threshold: number; // Minimum size in bytes to trigger compression
  };
  connectionPool: {
    maxConnections: number;
    idleTimeout: number; // Milliseconds
    acquireTimeout: number; // Milliseconds
  };
  rateLimiting: {
    enabled: boolean;
    windowMs: number; // Time window in milliseconds
    maxRequests: number; // Maximum requests per window
  };
  batchProcessing: {
    enabled: boolean;
    maxBatchSize: number;
    batchTimeout: number; // Milliseconds
  };
}

export interface ApiPerformanceStats {
  cacheHits: number;
  cacheMisses: number;
  compressionRatio: number;
  activeConnections: number;
  rateLimitBlocks: number;
  batchedRequests: number;
  averageResponseTime: number;
}

export class ApiPerformanceManager {
  private static instance: ApiPerformanceManager;
  private config: ApiPerformanceConfig;
  private stats: ApiPerformanceStats;
  private cache: QueryCache;
  private rateLimiter: RateLimiter;
  private connectionPool: ConnectionPool;
  private graphqlBatcher: GraphQLBatcher;

  private constructor() {
    this.config = {
      caching: {
        enabled: true,
        ttl: 3600, // 1 hour
        maxSize: 100, // 100 MB
      },
      compression: {
        enabled: true,
        level: 6,
        threshold: 1024, // 1 KB
      },
      connectionPool: {
        maxConnections: 100,
        idleTimeout: 30000, // 30 seconds
        acquireTimeout: 5000, // 5 seconds
      },
      rateLimiting: {
        enabled: true,
        windowMs: 60000, // 1 minute
        maxRequests: 100,
      },
      batchProcessing: {
        enabled: true,
        maxBatchSize: 50,
        batchTimeout: 50, // 50 milliseconds
      },
    };

    this.stats = {
      cacheHits: 0,
      cacheMisses: 0,
      compressionRatio: 0,
      activeConnections: 0,
      rateLimitBlocks: 0,
      batchedRequests: 0,
      averageResponseTime: 0,
    };

    this.initializeComponents();
  }

  public static getInstance(): ApiPerformanceManager {
    if (!ApiPerformanceManager.instance) {
      ApiPerformanceManager.instance = new ApiPerformanceManager();
    }
    return ApiPerformanceManager.instance;
  }

  private initializeComponents(): void {
    this.cache = QueryCache.getInstance();
    this.rateLimiter = new RateLimiter(this.config.rateLimiting);
    this.connectionPool = new ConnectionPool(this.config.connectionPool);
    this.graphqlBatcher = new GraphQLBatcher(this.config.batchProcessing);
  }

  public async handleRequest(request: any): Promise<any> {
    const startTime = Date.now();

    try {
      // Check rate limit
      if (this.config.rateLimiting.enabled) {
        const allowed = await this.rateLimiter.checkLimit(request);
        if (!allowed) {
          this.stats.rateLimitBlocks++;
          throw new Error('Rate limit exceeded');
        }
      }

      // Try cache first
      if (this.config.caching.enabled) {
        const cachedResponse = await this.getCachedResponse(request);
        if (cachedResponse) {
          this.stats.cacheHits++;
          return this.compressResponse(cachedResponse);
        }
        this.stats.cacheMisses++;
      }

      // Get connection from pool
      const connection = await this.connectionPool.acquire();
      this.stats.activeConnections = this.connectionPool.getActiveConnections();

      try {
        // Batch GraphQL requests if applicable
        let response;
        if (this.isGraphQLRequest(request) && this.config.batchProcessing.enabled) {
          response = await this.graphqlBatcher.addToBatch(request);
          this.stats.batchedRequests++;
        } else {
          response = await this.processRequest(request, connection);
        }

        // Cache the response
        if (this.config.caching.enabled) {
          await this.cacheResponse(request, response);
        }

        // Compress the response
        const compressedResponse = await this.compressResponse(response);

        // Update performance metrics
        this.updateMetrics(startTime, response);

        return compressedResponse;
      } finally {
        await this.connectionPool.release(connection);
      }
    } catch (error) {
      devLogger.error('Request processing failed', { error });
      throw error;
    }
  }

  private async getCachedResponse(request: any): Promise<any> {
    const cacheKey = this.generateCacheKey(request);
    return this.cache.get(cacheKey);
  }

  private async cacheResponse(request: any, response: any): Promise<void> {
    const cacheKey = this.generateCacheKey(request);
    await this.cache.set(cacheKey, response, this.config.caching.ttl);
  }

  private generateCacheKey(request: any): string {
    // Generate unique cache key based on request properties
    return `${request.method}:${request.path}:${JSON.stringify(request.params)}`;
  }

  private async compressResponse(response: any): Promise<any> {
    if (!this.config.compression.enabled || !this.shouldCompress(response)) {
      return response;
    }

    try {
      const originalSize = Buffer.from(JSON.stringify(response)).length;
      const compressed = await this.gzipCompress(response);
      const compressedSize = compressed.length;

      this.stats.compressionRatio = originalSize / compressedSize;
      PerformanceMonitor.recordMetric('compression_ratio', this.stats.compressionRatio);

      return compressed;
    } catch (error) {
      devLogger.error('Response compression failed', { error });
      return response;
    }
  }

  private shouldCompress(response: any): boolean {
    const size = Buffer.from(JSON.stringify(response)).length;
    return size >= this.config.compression.threshold;
  }

  private gzipCompress(data: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      zlib.gzip(
        JSON.stringify(data),
        { level: this.config.compression.level },
        (error, compressed) => {
          if (error) {reject(error);}
          else {resolve(compressed);}
        }
      );
    });
  }

  private async processRequest(request: any, connection: any): Promise<any> {
    // Implement actual request processing logic
    return {};
  }

  private isGraphQLRequest(request: any): boolean {
    return request.path === '/graphql' && request.method === 'POST';
  }

  private updateMetrics(startTime: number, response: any): void {
    const responseTime = Date.now() - startTime;
    
    // Update average response time using exponential moving average
    this.stats.averageResponseTime = this.stats.averageResponseTime * 0.9 + responseTime * 0.1;

    // Record metrics
    PerformanceMonitor.recordMetric('response_time', responseTime);
    PerformanceMonitor.recordMetric('active_connections', this.stats.activeConnections);
    PerformanceMonitor.recordMetric('cache_hit_ratio', 
      this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses)
    );
  }

  public getStats(): ApiPerformanceStats {
    return { ...this.stats };
  }

  public setConfig(config: Partial<ApiPerformanceConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };

    // Update component configurations
    if (config.rateLimiting) {
      this.rateLimiter.updateConfig(config.rateLimiting);
    }
    if (config.connectionPool) {
      this.connectionPool.updateConfig(config.connectionPool);
    }
    if (config.batchProcessing) {
      this.graphqlBatcher.updateConfig(config.batchProcessing);
    }
  }
} 
