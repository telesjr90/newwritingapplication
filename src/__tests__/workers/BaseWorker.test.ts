import { Logger } from '../../logging/logger';
import { BaseWorker, WorkerConfig } from '../../workers/BaseWorker';

// Mock Logger
jest.mock('../../logging/logger', () => ({
  Logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

// Test implementation of BaseWorker
class TestWorker extends BaseWorker {
  public async process<T>(data: unknown): Promise<T> {
    return this.executeTask(async () => {
      if (data === 'error') {
        throw new Error('Test error');
      }
      return data as T;
    });
  }

  // Expose protected method for testing
  public async testExecuteTask<T>(task: () => Promise<T>): Promise<T> {
    return this.executeTask(task);
  }
}

describe('BaseWorker', () => {
  const defaultConfig: WorkerConfig = {
    maxMemoryMb: 512,
    timeoutMs: 5000,
    priority: 'normal',
  };

  let worker: TestWorker;

  beforeEach(() => {
    jest.clearAllMocks();
    worker = new TestWorker(defaultConfig);
  });

  describe('constructor', () => {
    it('should initialize with default metrics', () => {
      const metrics = worker.getMetrics();
      expect(metrics).toEqual({
        cpuUsage: 0,
        memoryUsageMb: 0,
        activeTasks: 0,
        lastTaskDuration: 0,
      });
    });

    it('should store provided configuration', () => {
      const customConfig: WorkerConfig = {
        maxMemoryMb: 1024,
        timeoutMs: 10000,
        priority: 'high',
      };
      const customWorker = new TestWorker(customConfig);
      expect(customWorker['config']).toEqual(customConfig);
    });
  });

  describe('process', () => {
    it('should process data successfully', async () => {
      const result = await worker.process('test');
      expect(result).toBe('test');
      expect(Logger.info).toHaveBeenCalledWith(
        'Task completed successfully',
        expect.any(Object)
      );
    });

    it('should handle errors during processing', async () => {
      await expect(worker.process('error')).rejects.toThrow('Test error');
      expect(Logger.error).toHaveBeenCalledWith(
        'Task execution failed',
        expect.any(Object)
      );
    });

    it('should update metrics during processing', async () => {
      await worker.process('test');
      const metrics = worker.getMetrics();
      expect(metrics.activeTasks).toBe(0);
      expect(metrics.lastTaskDuration).toBeGreaterThan(0);
    });

    it('should handle task timeout', async () => {
      const timeoutWorker = new TestWorker({
        ...defaultConfig,
        timeoutMs: 100,
      });

      const longTask = () => new Promise(resolve => setTimeout(resolve, 200));
      await expect(timeoutWorker.testExecuteTask(longTask)).rejects.toThrow('Task timeout');
    });
  });

  describe('resource monitoring', () => {
    it('should warn when memory exceeds limit', async () => {
      // Mock memory usage
      const originalMemoryUsage = process.memoryUsage;
      process.memoryUsage = jest.fn().mockReturnValue({
        heapUsed: 1024 * 1024 * 1024, // 1GB
        heapTotal: 2 * 1024 * 1024 * 1024,
        external: 0,
        rss: 3 * 1024 * 1024 * 1024,
        arrayBuffers: 0,
      }) as () => NodeJS.MemoryUsage;

      await worker.process('test');

      expect(Logger.warn).toHaveBeenCalledWith(
        'Worker exceeding memory limit',
        expect.any(Object)
      );

      // Restore original function
      process.memoryUsage = originalMemoryUsage;
    });

    it('should calculate CPU usage based on active tasks', async () => {
      const tasks = [
        worker.process('task1'),
        worker.process('task2'),
        worker.process('task3'),
      ];

      // Check metrics during task execution
      const metrics = worker.getMetrics();
      expect(metrics.cpuUsage).toBeLessThanOrEqual(100);
      expect(metrics.cpuUsage).toBeGreaterThan(0);

      await Promise.all(tasks);

      // Check metrics after tasks complete
      const finalMetrics = worker.getMetrics();
      expect(finalMetrics.cpuUsage).toBe(0);
      expect(finalMetrics.activeTasks).toBe(0);
    });
  });

  describe('metrics', () => {
    it('should return a copy of metrics', () => {
      const metrics = worker.getMetrics();
      metrics.cpuUsage = 100;

      const newMetrics = worker.getMetrics();
      expect(newMetrics.cpuUsage).toBe(0);
    });

    it('should track task duration', async () => {
      await worker.process('test');
      const metrics = worker.getMetrics();
      expect(metrics.lastTaskDuration).toBeGreaterThan(0);
    });

    it('should reset active tasks on error', async () => {
      try {
        await worker.process('error');
      } catch {
        // Expected error
      }

      const metrics = worker.getMetrics();
      expect(metrics.activeTasks).toBe(0);
    });
  });
});
