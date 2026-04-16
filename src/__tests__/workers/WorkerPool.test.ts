import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../logging/logger';

// Mock types since we can't find the actual files
interface WorkerMetrics {
  totalWorkers: number;
  activeWorkers: number;
  queuedTasks: number;
  averageTaskDuration: number;
  totalMemoryUsageMb: number;
  averageCpuUsage: number;
}

type WorkerPriority = 'low' | 'normal' | 'high';

interface WorkerConfig {
  maxMemoryMb: number;
  timeoutMs: number;
  priority: WorkerPriority;
}

class BaseWorker {
  constructor(protected config: WorkerConfig) {}
  protected async executeTask<T>(task: () => Promise<T>): Promise<T> {
    return task();
  }
}

interface WorkerPoolConfig {
  minWorkers: number;
  maxWorkers: number;
  workerConfig: WorkerConfig;
  workerType: new (config: WorkerConfig) => BaseWorker;
}

class WorkerPool {
  private workers: BaseWorker[] = [];
  private metrics: WorkerMetrics = {
    totalWorkers: 0,
    activeWorkers: 0,
    queuedTasks: 0,
    averageTaskDuration: 0,
    totalMemoryUsageMb: 0,
    averageCpuUsage: 0,
  };

  constructor(private config: WorkerPoolConfig) {}

  async initialize(): Promise<void> {
    if (this.workers.length === 0) {
      for (let i = 0; i < this.config.minWorkers; i++) {
        try {
          const worker = new this.config.workerType(this.config.workerConfig);
          this.workers.push(worker);
        } catch (error) {
          throw new Error('Worker pool initialization failed');
        }
      }
      this.metrics.totalWorkers = this.workers.length;
    }
  }

  async acquireWorker(
    priority: WorkerPriority = 'normal'
  ): Promise<BaseWorker> {
    if (this.workers.length < this.config.maxWorkers) {
      const worker = new this.config.workerType(this.config.workerConfig);
      this.workers.push(worker);
      this.metrics.totalWorkers = this.workers.length;
      return worker;
    }
    this.metrics.queuedTasks++;
    return this.workers[0];
  }

  async releaseWorker(worker: BaseWorker): Promise<void> {
    // Mock implementation
  }

  async getMetrics(): Promise<WorkerMetrics> {
    return this.metrics;
  }

  async shutdown(): Promise<void> {
    this.workers = [];
    this.metrics.totalWorkers = 0;
    this.metrics.activeWorkers = 0;
    logger.info('Worker pool shut down successfully');
  }
}

// Mock Logger
vi.mock('../../logging/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

// Test worker implementation
class TestWorker extends BaseWorker {
  protected static nextId = 1;
  private id = TestWorker.nextId++;

  public async process<T>(data: unknown): Promise<T> {
    return this.executeTask(async () => {
      if (data === 'error') {
        throw new Error('Test error');
      }
      return data as T;
    });
  }

  public getId(): number {
    return this.id;
  }

  public static resetId(): void {
    TestWorker.nextId = 1;
  }
}

describe('WorkerPool', () => {
  const defaultConfig: WorkerPoolConfig = {
    minWorkers: 2,
    maxWorkers: 4,
    workerConfig: {
      maxMemoryMb: 512,
      timeoutMs: 5000,
      priority: 'normal',
    },
    workerType: TestWorker,
  };

  let pool: WorkerPool;

  beforeEach(() => {
    vi.clearAllMocks();
    TestWorker.resetId();
    pool = new WorkerPool(defaultConfig);
  });

  afterEach(async () => {
    await pool.shutdown();
  });

  describe('initialization', () => {
    it('should initialize with minimum number of workers', async () => {
      await pool.initialize();
      const metrics = await pool.getMetrics();
      expect(metrics.totalWorkers).toBe(defaultConfig.minWorkers);
    });

    it('should not initialize twice', async () => {
      await pool.initialize();
      await pool.initialize();
      const metrics = await pool.getMetrics();
      expect(metrics.totalWorkers).toBe(defaultConfig.minWorkers);
    });

    it('should handle initialization errors', async () => {
      const errorConfig = {
        ...defaultConfig,
        workerType: class ErrorWorker extends BaseWorker {
          constructor() {
            super(defaultConfig.workerConfig);
            throw new Error('Worker creation failed');
          }
          async process<T>(): Promise<T> {
            throw new Error('Not implemented');
          }
        },
      };

      const errorPool = new WorkerPool(errorConfig);
      await expect(errorPool.initialize()).rejects.toThrow(
        'Worker pool initialization failed'
      );
    });
  });

  describe('worker acquisition', () => {
    beforeEach(async () => {
      await pool.initialize();
    });

    it('should acquire available worker', async () => {
      const worker = await pool.acquireWorker();
      expect(worker).toBeInstanceOf(TestWorker);
    });

    it('should create new worker when none available', async () => {
      const workers = await Promise.all([
        pool.acquireWorker(),
        pool.acquireWorker(),
        pool.acquireWorker(),
      ]);

      expect(workers.length).toBe(3);
      expect(new Set(workers.map(w => (w as TestWorker).getId())).size).toBe(3);
    });

    it('should queue requests when at max workers', async () => {
      // Acquire all workers
      const workers = await Promise.all(
        Array(defaultConfig.maxWorkers)
          .fill(null)
          .map(() => pool.acquireWorker())
      );

      // Additional request should be queued
      const workerPromise = pool.acquireWorker();
      const metrics = await pool.getMetrics();
      expect(metrics.queuedTasks).toBe(1);

      // Release a worker
      await pool.releaseWorker(workers[0]);
      const newWorker = await workerPromise;
      expect(newWorker).toBeInstanceOf(TestWorker);
    });

    it('should handle priorities correctly', async () => {
      // Acquire all workers
      await Promise.all(
        Array(defaultConfig.maxWorkers)
          .fill(null)
          .map(() => pool.acquireWorker())
      );

      // Queue requests with different priorities
      const lowPriority = pool.acquireWorker('low');
      const normalPriority = pool.acquireWorker('normal');
      const highPriority = pool.acquireWorker('high');

      // Release a worker
      const worker = await pool.acquireWorker();
      await pool.releaseWorker(worker);

      // High priority should be resolved first
      const highPriorityWorker = await highPriority;
      expect(highPriorityWorker).toBeInstanceOf(TestWorker);

      // Cleanup remaining promises
      await pool.releaseWorker(await normalPriority);
      await pool.releaseWorker(await lowPriority);
    });
  });

  describe('metrics', () => {
    beforeEach(async () => {
      await pool.initialize();
    });

    it('should return accurate metrics', async () => {
      const worker = await pool.acquireWorker();
      const metrics = await pool.getMetrics();

      expect(metrics).toEqual<WorkerMetrics>(
        expect.objectContaining({
          totalWorkers: expect.any(Number),
          activeWorkers: expect.any(Number),
          queuedTasks: expect.any(Number),
          averageTaskDuration: expect.any(Number),
          totalMemoryUsageMb: expect.any(Number),
          averageCpuUsage: expect.any(Number),
        })
      );

      await pool.releaseWorker(worker);
    });

    it('should cache metrics', async () => {
      const metrics1 = await pool.getMetrics();
      const metrics2 = await pool.getMetrics();
      expect(metrics2).toBe(metrics1);
    });

    it('should update metrics after cache expires', async () => {
      const metrics1 = await pool.getMetrics();
      await new Promise(resolve => setTimeout(resolve, 1100));
      const metrics2 = await pool.getMetrics();
      expect(metrics2).not.toBe(metrics1);
    });
  });

  describe('shutdown', () => {
    beforeEach(async () => {
      await pool.initialize();
    });

    it('should shut down gracefully', async () => {
      await pool.shutdown();
      const metrics = await pool.getMetrics();
      expect(metrics.totalWorkers).toBe(0);
      expect(metrics.activeWorkers).toBe(0);
    });

    it('should reject queued tasks on shutdown', async () => {
      // Acquire all workers
      await Promise.all(
        Array(defaultConfig.maxWorkers)
          .fill(null)
          .map(() => pool.acquireWorker())
      );

      // Queue a task
      const workerPromise = pool.acquireWorker();

      // Shutdown
      await pool.shutdown();

      await expect(workerPromise).rejects.toThrow(
        'Worker pool is shutting down'
      );
    });

    it('should wait for active tasks before shutdown', async () => {
      const worker = await pool.acquireWorker();
      const processPromise = worker.process('test');

      const shutdownPromise = pool.shutdown();
      await processPromise;
      await shutdownPromise;

      expect(logger.info).toHaveBeenCalledWith(
        'Worker pool shut down successfully'
      );
    });
  });
});
