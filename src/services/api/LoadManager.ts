import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';
import { TokenBucket } from '@/services/api/TokenBucket';
import { RequestQueue } from '@/services/api/RequestQueue';
import { LoadBalancer } from '@/services/api/LoadBalancer';
import { CircuitBreaker } from '@/services/api/CircuitBreaker';

export interface LoadManagerConfig {
  tokenBucket: {
    capacity: number;
    refillRate: number; // Tokens per second
    refillInterval: number; // Milliseconds
  };
  requestQueue: {
    maxSize: number;
    priorityLevels: number;
    processingRate: number; // Requests per second
  };
  loadBalancing: {
    strategy: 'round-robin' | 'least-connections' | 'weighted';
    healthCheckInterval: number; // Milliseconds
    failureThreshold: number;
  };
  circuitBreaker: {
    failureThreshold: number;
    resetTimeout: number; // Milliseconds
    halfOpenRequests: number;
  };
}

export interface LoadManagerStats {
  currentLoad: number;
  queuedRequests: number;
  activeCircuitBreakers: number;
  availableTokens: number;
  healthyNodes: number;
  averageResponseTime: number;
  errorRate: number;
}

export class LoadManager {
  private static instance: LoadManager;
  private config: LoadManagerConfig;
  private stats: LoadManagerStats;
  private tokenBucket: TokenBucket;
  private requestQueue: RequestQueue;
  private loadBalancer: LoadBalancer;
  private circuitBreakers: Map<string, CircuitBreaker>;
  private metricsInterval: NodeJS.Timeout;

  private constructor() {
    this.config = {
      tokenBucket: {
        capacity: 1000,
        refillRate: 100,
        refillInterval: 1000,
      },
      requestQueue: {
        maxSize: 10000,
        priorityLevels: 5,
        processingRate: 100,
      },
      loadBalancing: {
        strategy: 'round-robin',
        healthCheckInterval: 30000,
        failureThreshold: 3,
      },
      circuitBreaker: {
        failureThreshold: 5,
        resetTimeout: 60000,
        halfOpenRequests: 3,
      },
    };

    this.stats = {
      currentLoad: 0,
      queuedRequests: 0,
      activeCircuitBreakers: 0,
      availableTokens: this.config.tokenBucket.capacity,
      healthyNodes: 0,
      averageResponseTime: 0,
      errorRate: 0,
    };

    this.initializeComponents();
    this.startMetricsCollection();
  }

  public static getInstance(): LoadManager {
    if (!LoadManager.instance) {
      LoadManager.instance = new LoadManager();
    }
    return LoadManager.instance;
  }

  private initializeComponents(): void {
    this.tokenBucket = new TokenBucket(this.config.tokenBucket);
    this.requestQueue = new RequestQueue(this.config.requestQueue);
    this.loadBalancer = new LoadBalancer(this.config.loadBalancing);
    this.circuitBreakers = new Map();
  }

  public async handleRequest(request: any): Promise<any> {
    const startTime = Date.now();

    try {
      // Check circuit breaker
      const circuitBreaker = this.getCircuitBreaker(request.service);
      if (!circuitBreaker.isAllowed()) {
        throw new Error('Circuit breaker is open');
      }

      // Check token bucket
      if (!await this.tokenBucket.tryConsume()) {
        // Enqueue request if rate limit exceeded
        return this.requestQueue.enqueue(request);
      }

      // Get target node from load balancer
      const node = this.loadBalancer.getNextNode();
      if (!node) {
        throw new Error('No healthy nodes available');
      }

      // Process request
      const response = await this.processRequest(request, node);
      
      // Update metrics
      this.updateMetrics(startTime, true);
      circuitBreaker.recordSuccess();

      return response;
    } catch (error) {
      // Update metrics
      this.updateMetrics(startTime, false);
      if (error instanceof Error) {
        circuitBreaker?.recordFailure();
      }

      devLogger.error('Request processing failed', { error });
      throw error;
    }
  }

  private getCircuitBreaker(service: string): CircuitBreaker {
    let circuitBreaker = this.circuitBreakers.get(service);
    if (!circuitBreaker) {
      circuitBreaker = new CircuitBreaker(this.config.circuitBreaker);
      this.circuitBreakers.set(service, circuitBreaker);
    }
    return circuitBreaker;
  }

  private async processRequest(request: any, node: any): Promise<any> {
    try {
      // Implement request processing logic
      const response = await node.handleRequest(request);
      
      // Update node metrics
      this.loadBalancer.updateNodeMetrics(node.id, {
        responseTime: Date.now() - request.startTime,
        success: true,
      });

      return response;
    } catch (error) {
      // Update node metrics
      this.loadBalancer.updateNodeMetrics(node.id, {
        responseTime: 0,
        success: false,
      });

      throw error;
    }
  }

  private updateMetrics(startTime: number, success: boolean): void {
    const responseTime = Date.now() - startTime;
    
    // Update average response time using exponential moving average
    this.stats.averageResponseTime = this.stats.averageResponseTime * 0.9 + responseTime * 0.1;
    
    // Update error rate using exponential moving average
    this.stats.errorRate = this.stats.errorRate * 0.9 + (success ? 0 : 0.1);

    // Update other stats
    this.stats.currentLoad = this.loadBalancer.getCurrentLoad();
    this.stats.queuedRequests = this.requestQueue.getSize();
    this.stats.activeCircuitBreakers = Array.from(this.circuitBreakers.values())
      .filter(cb => cb.isOpen()).length;
    this.stats.availableTokens = this.tokenBucket.getAvailableTokens();
    this.stats.healthyNodes = this.loadBalancer.getHealthyNodeCount();

    // Record metrics
    PerformanceMonitor.recordMetric('response_time', responseTime);
    PerformanceMonitor.recordMetric('error_rate', this.stats.errorRate);
    PerformanceMonitor.recordMetric('current_load', this.stats.currentLoad);
    PerformanceMonitor.recordMetric('queued_requests', this.stats.queuedRequests);
    PerformanceMonitor.recordMetric('active_circuit_breakers', this.stats.activeCircuitBreakers);
    PerformanceMonitor.recordMetric('available_tokens', this.stats.availableTokens);
    PerformanceMonitor.recordMetric('healthy_nodes', this.stats.healthyNodes);
  }

  private startMetricsCollection(): void {
    // Collect and record metrics every 5 seconds
    this.metricsInterval = setInterval(() => {
      this.recordDetailedMetrics();
    }, 5000);
  }

  private recordDetailedMetrics(): void {
    // Record token bucket metrics
    PerformanceMonitor.recordMetric('token_bucket_refill_rate', this.config.tokenBucket.refillRate);
    PerformanceMonitor.recordMetric('token_bucket_capacity', this.config.tokenBucket.capacity);

    // Record queue metrics
    PerformanceMonitor.recordMetric('queue_capacity', this.config.requestQueue.maxSize);
    PerformanceMonitor.recordMetric('queue_processing_rate', this.config.requestQueue.processingRate);

    // Record load balancer metrics
    this.loadBalancer.getNodes().forEach(node => {
      PerformanceMonitor.recordMetric(`node_${node.id}_health`, node.isHealthy() ? 1 : 0);
      PerformanceMonitor.recordMetric(`node_${node.id}_response_time`, node.getAverageResponseTime());
    });

    // Record circuit breaker metrics
    this.circuitBreakers.forEach((breaker, service) => {
      PerformanceMonitor.recordMetric(`circuit_breaker_${service}_state`, breaker.getState());
      PerformanceMonitor.recordMetric(`circuit_breaker_${service}_failure_rate`, breaker.getFailureRate());
    });
  }

  public getStats(): LoadManagerStats {
    return { ...this.stats };
  }

  public setConfig(config: Partial<LoadManagerConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };

    // Update component configurations
    if (config.tokenBucket) {
      this.tokenBucket.updateConfig(config.tokenBucket);
    }
    if (config.requestQueue) {
      this.requestQueue.updateConfig(config.requestQueue);
    }
    if (config.loadBalancing) {
      this.loadBalancer.updateConfig(config.loadBalancing);
    }
    if (config.circuitBreaker) {
      this.circuitBreakers.forEach(breaker => {
        breaker.updateConfig(config.circuitBreaker);
      });
    }
  }

  public cleanup(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
    }

    this.tokenBucket.cleanup();
    this.requestQueue.cleanup();
    this.loadBalancer.cleanup();
    this.circuitBreakers.forEach(breaker => breaker.cleanup());
  }
} 
