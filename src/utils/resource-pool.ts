import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';

export interface ResourcePoolOptions<T> {
  minSize: number;
  maxSize: number;
  acquireTimeout: number;
  idleTimeout: number;
  factory: () => Promise<T>;
  validate: (resource: T) => Promise<boolean>;
  destroy: (resource: T) => Promise<void>;
}

interface PoolResource<T> {
  resource: T;
  lastUsed: number;
  inUse: boolean;
}

export class ResourcePool<T> {
  private resources: Map<number, PoolResource<T>> = new Map();
  private waitingQueue: Array<{
    resolve: (resource: T) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }> = [];
  private nextResourceId: number = 1;
  private maintenanceInterval: NodeJS.Timeout;

  constructor(private readonly options: ResourcePoolOptions<T>) {
    this.initialize();
    this.startMaintenance();
  }

  private async initialize(): Promise<void> {
    const measurementId = 'resource-pool-initialization';
    performanceMonitor.startMeasurement(measurementId);

    try {
      for (let i = 0; i < this.options.minSize; i++) {
        await this.createResource();
      }

      logger.info('Resource pool initialized', {
        minSize: this.options.minSize,
        maxSize: this.options.maxSize,
      });
    } catch (error) {
      logger.error('Resource pool initialization error', { error });
      throw error;
    } finally {
      performanceMonitor.endMeasurement(measurementId);
    }
  }

  private startMaintenance(): void {
    this.maintenanceInterval = setInterval(
      () => this.performMaintenance(),
      30000 // Run maintenance every 30 seconds
    );
  }

  private async performMaintenance(): Promise<void> {
    const now = Date.now();

    // Clean up idle resources
    for (const [id, poolResource] of this.resources.entries()) {
      if (
        !poolResource.inUse &&
        now - poolResource.lastUsed > this.options.idleTimeout &&
        this.resources.size > this.options.minSize
      ) {
        await this.destroyResource(id);
      }
    }

    // Validate active resources
    const validations = Array.from(this.resources.entries()).map(
      async ([id, poolResource]) => {
        if (!poolResource.inUse) {
          try {
            const isValid = await this.options.validate(poolResource.resource);
            if (!isValid) {
              await this.destroyResource(id);
              await this.createResource();
            }
          } catch (error) {
            logger.error('Resource validation error', { error, resourceId: id });
            await this.destroyResource(id);
            await this.createResource();
          }
        }
      }
    );

    await Promise.all(validations);
  }

  private async createResource(): Promise<number> {
    const resource = await this.options.factory();
    const id = this.nextResourceId++;

    this.resources.set(id, {
      resource,
      lastUsed: Date.now(),
      inUse: false,
    });

    logger.debug('Resource created', { resourceId: id });
    return id;
  }

  private async destroyResource(id: number): Promise<void> {
    const poolResource = this.resources.get(id);
    if (poolResource) {
      try {
        await this.options.destroy(poolResource.resource);
        this.resources.delete(id);
        logger.debug('Resource destroyed', { resourceId: id });
      } catch (error) {
        logger.error('Resource destruction error', { error, resourceId: id });
      }
    }
  }

  async acquire(): Promise<T> {
    // Try to get an available resource
    for (const [id, poolResource] of this.resources.entries()) {
      if (!poolResource.inUse) {
        poolResource.inUse = true;
        poolResource.lastUsed = Date.now();
        return poolResource.resource;
      }
    }

    // Create new resource if possible
    if (this.resources.size < this.options.maxSize) {
      const id = await this.createResource();
      const poolResource = this.resources.get(id)!;
      poolResource.inUse = true;
      return poolResource.resource;
    }

    // Wait for a resource to become available
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waitingQueue.findIndex(
          (waiter) => waiter.timeout === timeout
        );
        if (index !== -1) {
          this.waitingQueue.splice(index, 1);
          reject(new Error('Resource acquisition timeout'));
        }
      }, this.options.acquireTimeout);

      this.waitingQueue.push({ resolve, reject, timeout });
    });
  }

  async release(resource: T): Promise<void> {
    // Find the resource in the pool
    for (const [id, poolResource] of this.resources.entries()) {
      if (poolResource.resource === resource) {
        poolResource.inUse = false;
        poolResource.lastUsed = Date.now();

        // Handle waiting acquirers
        if (this.waitingQueue.length > 0) {
          const waiter = this.waitingQueue.shift()!;
          clearTimeout(waiter.timeout);
          poolResource.inUse = true;
          waiter.resolve(poolResource.resource);
        }

        return;
      }
    }

    logger.warn('Attempted to release an unknown resource');
  }

  async shutdown(): Promise<void> {
    clearInterval(this.maintenanceInterval);

    // Reject all waiting acquirers
    this.waitingQueue.forEach((waiter) => {
      clearTimeout(waiter.timeout);
      waiter.reject(new Error('Resource pool is shutting down'));
    });
    this.waitingQueue = [];

    // Destroy all resources
    const destroyPromises = Array.from(this.resources.keys()).map((id) =>
      this.destroyResource(id)
    );
    await Promise.all(destroyPromises);

    logger.info('Resource pool shut down');
  }

  getMetrics() {
    return {
      totalResources: this.resources.size,
      inUseResources: Array.from(this.resources.values()).filter((r) => r.inUse)
        .length,
      waitingAcquirers: this.waitingQueue.length,
    };
  }
} 
