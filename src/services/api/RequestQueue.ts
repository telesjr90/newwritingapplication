import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface RequestQueueConfig {
  maxSize: number;
  priorityLevels: number;
  processingRate: number;
}

interface QueuedRequest {
  id: string;
  priority: number;
  timestamp: number;
  request: any;
  resolve: (response: any) => void;
  reject: (error: Error) => void;
}

export class RequestQueue {
  private config: RequestQueueConfig;
  private queues: Map<number, QueuedRequest[]>;
  private processingInterval: NodeJS.Timeout;
  private processing: boolean;

  constructor(config: RequestQueueConfig) {
    this.config = config;
    this.queues = new Map();
    this.processing = false;

    // Initialize priority queues
    for (let i = 0; i < config.priorityLevels; i++) {
      this.queues.set(i, []);
    }

    this.startProcessing();
  }

  public async enqueue(request: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const priority = this.calculatePriority(request);
      const queue = this.queues.get(priority);

      if (!queue) {
        reject(new Error('Invalid priority level'));
        return;
      }

      if (this.getTotalSize() >= this.config.maxSize) {
        reject(new Error('Queue is full'));
        PerformanceMonitor.recordMetric('queue_overflow', 1);
        return;
      }

      const queuedRequest: QueuedRequest = {
        id: this.generateRequestId(),
        priority,
        timestamp: Date.now(),
        request,
        resolve,
        reject,
      };

      queue.push(queuedRequest);
      this.recordQueueMetrics();

      devLogger.info('Request enqueued', {
        id: queuedRequest.id,
        priority,
        queueSize: queue.length,
      });
    });
  }

  private calculatePriority(request: any): number {
    // Implement priority calculation logic based on request properties
    // For example: user tier, request type, resource type, etc.
    const basePriority = request.priority ?? 0;
    return Math.min(Math.max(basePriority, 0), this.config.priorityLevels - 1);
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private startProcessing(): void {
    // Process requests at the configured rate
    const interval = Math.floor(1000 / this.config.processingRate);
    this.processingInterval = setInterval(() => {
      this.processNextRequest();
    }, interval);
  }

  private async processNextRequest(): Promise<void> {
    if (this.processing) {
      return;
    }

    this.processing = true;
    try {
      const request = this.dequeue();
      if (!request) {
        return;
      }

      const startTime = Date.now();
      try {
        // Process the request
        const response = await this.processRequest(request.request);
        request.resolve(response);

        // Record success metrics
        const processingTime = Date.now() - startTime;
        PerformanceMonitor.recordMetric('queue_processing_time', processingTime);
        PerformanceMonitor.recordMetric('queue_processed_success', 1);
      } catch (error) {
        // Record failure metrics
        PerformanceMonitor.recordMetric('queue_processed_failure', 1);
        if (error instanceof Error) {
          request.reject(error);
        } else {
          request.reject(new Error('Unknown error'));
        }
      }
    } finally {
      this.processing = false;
      this.recordQueueMetrics();
    }
  }

  private dequeue(): QueuedRequest | undefined {
    // Find the highest priority non-empty queue
    for (let priority = this.config.priorityLevels - 1; priority >= 0; priority--) {
      const queue = this.queues.get(priority);
      if (queue && queue.length > 0) {
        // Sort by timestamp if same priority
        queue.sort((a, b) => a.timestamp - b.timestamp);
        return queue.shift();
      }
    }
    return undefined;
  }

  private async processRequest(request: any): Promise<any> {
    // Implement request processing logic
    // This would typically forward the request to the actual handler
    return {};
  }

  private recordQueueMetrics(): void {
    // Record size metrics for each priority level
    this.queues.forEach((queue, priority) => {
      PerformanceMonitor.recordMetric(`queue_size_p${priority}`, queue.length);
    });

    // Record total queue size
    const totalSize = this.getTotalSize();
    PerformanceMonitor.recordMetric('queue_size_total', totalSize);

    // Record queue utilization
    const utilization = totalSize / this.config.maxSize;
    PerformanceMonitor.recordMetric('queue_utilization', utilization);

    // Record average wait time
    this.recordWaitTimeMetrics();
  }

  private recordWaitTimeMetrics(): void {
    const now = Date.now();
    this.queues.forEach((queue, priority) => {
      if (queue.length > 0) {
        const waitTimes = queue.map(req => now - req.timestamp);
        const averageWaitTime = waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length;
        PerformanceMonitor.recordMetric(`queue_wait_time_p${priority}`, averageWaitTime);
      }
    });
  }

  public getSize(): number {
    return this.getTotalSize();
  }

  private getTotalSize(): number {
    return Array.from(this.queues.values())
      .reduce((total, queue) => total + queue.length, 0);
  }

  public updateConfig(config: Partial<RequestQueueConfig>): void {
    const oldConfig = this.config;
    this.config = {
      ...this.config,
      ...config,
    };

    // Handle priority levels change
    if (config.priorityLevels !== undefined && 
        config.priorityLevels !== oldConfig.priorityLevels) {
      this.handlePriorityLevelsChange(oldConfig.priorityLevels, config.priorityLevels);
    }

    // Handle processing rate change
    if (config.processingRate !== undefined && 
        config.processingRate !== oldConfig.processingRate) {
      clearInterval(this.processingInterval);
      this.startProcessing();
    }

    devLogger.info('Request queue configuration updated', {
      oldConfig,
      newConfig: this.config,
    });
  }

  private handlePriorityLevelsChange(oldLevels: number, newLevels: number): void {
    if (newLevels > oldLevels) {
      // Add new priority levels
      for (let i = oldLevels; i < newLevels; i++) {
        this.queues.set(i, []);
      }
    } else {
      // Remove and redistribute requests from removed levels
      for (let i = newLevels; i < oldLevels; i++) {
        const queue = this.queues.get(i);
        if (queue) {
          // Move requests to highest remaining priority level
          const targetQueue = this.queues.get(newLevels - 1);
          if (targetQueue) {
            targetQueue.push(...queue);
          }
          this.queues.delete(i);
        }
      }
    }
  }

  public cleanup(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
    }

    // Reject all pending requests
    this.queues.forEach(queue => {
      queue.forEach(request => {
        request.reject(new Error('Request queue is shutting down'));
      });
    });
    this.queues.clear();
  }
} 
