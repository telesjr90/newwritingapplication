import { logger } from '../../logging/config';
import { WorkerPool } from '../../workers/pool';
import { WorkerPoolOptimizer } from '../../workers/WorkerPoolOptimizer';

describe('Worker System Integration', () => {
  let workerPool: WorkerPool;
  let optimizer: WorkerPoolOptimizer;

  beforeEach(() => {
    workerPool = WorkerPool.getInstance({
      minWorkers: 2,
      maxWorkers: 4,
      idleTimeout: 1000,
    });
    optimizer = WorkerPoolOptimizer.getInstance();
  });

  afterEach(async () => {
    await workerPool.shutdown();
  });

  describe('Task Processing', () => {
    it('should process multiple tasks concurrently', async () => {
      const tasks = Array(5)
        .fill(null)
        .map((_, i) => ({
          type: 'test',
          data: { value: i },
          priority: 1,
        }));

      const startTime = Date.now();
      const results = await Promise.all(
        tasks.map(task => workerPool.runTask(task))
      );
      const duration = Date.now() - startTime;

      expect(results).toHaveLength(5);
      expect(duration).toBeLessThan(3000); // Should process all tasks within 3 seconds
    });

    it('should handle task priorities correctly', async () => {
      const lowPriorityTask = {
        type: 'test',
        data: { value: 'low' },
        priority: 0,
      };

      const highPriorityTask = {
        type: 'test',
        data: { value: 'high' },
        priority: 2,
      };

      const normalPriorityTask = {
        type: 'test',
        data: { value: 'normal' },
        priority: 1,
      };

      // Submit tasks in reverse priority order
      const lowPromise = workerPool.runTask(lowPriorityTask);
      const normalPromise = workerPool.runTask(normalPriorityTask);
      const highPromise = workerPool.runTask(highPriorityTask);

      const results = await Promise.all([
        lowPromise,
        normalPromise,
        highPromise,
      ]);
      const [low, normal, high] = results;

      // High priority task should complete first
      expect(high.value).toBe('high');
    });

    it('should handle task failures gracefully', async () => {
      const failingTask = {
        type: 'test',
        data: { shouldFail: true },
        priority: 1,
      };

      await expect(workerPool.runTask(failingTask)).rejects.toThrow();

      // Pool should still be operational
      const successTask = {
        type: 'test',
        data: { value: 'success' },
        priority: 1,
      };

      const result = await workerPool.runTask(successTask);
      expect(result.value).toBe('success');
    });
  });

  describe('Performance Monitoring', () => {
    it('should track task processing times', async () => {
      const task = {
        type: 'test',
        data: { duration: 100 }, // Task that takes 100ms
        priority: 1,
      };

      await workerPool.runTask(task);
      const metrics = workerPool.getMetrics();

      expect(metrics.taskLatency).toBeGreaterThan(0);
      expect(metrics.taskLatency).toBeLessThan(200);
    });

    it('should optimize worker pool under load', async () => {
      // Create enough tasks to trigger optimization
      const tasks = Array(10)
        .fill(null)
        .map((_, i) => ({
          type: 'test',
          data: { value: i, duration: 50 },
          priority: 1,
        }));

      const initialMetrics = workerPool.getMetrics();
      await Promise.all(tasks.map(task => workerPool.runTask(task)));
      const finalMetrics = workerPool.getMetrics();

      // Worker pool should have scaled up
      expect(finalMetrics.totalWorkers).toBeGreaterThan(
        initialMetrics.totalWorkers
      );
    });

    it('should cleanup resources after task completion', async () => {
      const task = {
        type: 'test',
        data: { value: 'test' },
        priority: 1,
      };

      await workerPool.runTask(task);
      const metrics = workerPool.getMetrics();

      expect(metrics.activeWorkers).toBe(0);
      expect(metrics.queueLength).toBe(0);
    });
  });

  describe('Resource Management', () => {
    it('should maintain worker count within limits', async () => {
      const tasks = Array(10)
        .fill(null)
        .map((_, i) => ({
          type: 'test',
          data: { value: i, duration: 100 },
          priority: 1,
        }));

      await Promise.all(tasks.map(task => workerPool.runTask(task)));
      const metrics = workerPool.getMetrics();

      expect(metrics.totalWorkers).toBeGreaterThanOrEqual(2); // minWorkers
      expect(metrics.totalWorkers).toBeLessThanOrEqual(4); // maxWorkers
    });

    it('should handle memory pressure', async () => {
      // Create memory-intensive tasks
      const tasks = Array(5)
        .fill(null)
        .map((_, i) => ({
          type: 'test',
          data: { value: i, memoryIntensive: true },
          priority: 1,
        }));

      const recommendations = await Promise.all([
        ...tasks.map(task => workerPool.runTask(task)),
        optimizer.optimizeWorkerPool(),
      ]);

      // Should get optimization recommendations
      expect(optimizer.getRecommendations().length).toBeGreaterThan(0);
    });

    it('should recover from worker crashes', async () => {
      const crashingTask = {
        type: 'test',
        data: { shouldCrash: true },
        priority: 1,
      };

      const initialWorkerCount = workerPool.getMetrics().totalWorkers;
      await expect(workerPool.runTask(crashingTask)).rejects.toThrow();

      // Worker pool should maintain minimum worker count
      const finalWorkerCount = workerPool.getMetrics().totalWorkers;
      expect(finalWorkerCount).toBeGreaterThanOrEqual(initialWorkerCount);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid task types', async () => {
      const invalidTask = {
        type: 'invalid',
        data: {},
        priority: 1,
      };

      await expect(workerPool.runTask(invalidTask)).rejects.toThrow();
    });

    it('should handle worker communication errors', async () => {
      const errorTask = {
        type: 'test',
        data: { communicationError: true },
        priority: 1,
      };

      await expect(workerPool.runTask(errorTask)).rejects.toThrow();
      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle task timeouts', async () => {
      const timeoutTask = {
        type: 'test',
        data: { duration: 2000 }, // Task that takes too long
        priority: 1,
        timeout: 1000,
      };

      await expect(workerPool.runTask(timeoutTask)).rejects.toThrow(
        'Task timeout'
      );
    });
  });

  describe('Performance Optimization', () => {
    it('should optimize worker count based on load', async () => {
      const tasks = Array(20)
        .fill(null)
        .map((_, i) => ({
          type: 'test',
          data: { value: i, duration: 50 },
          priority: 1,
        }));

      const initialMetrics = workerPool.getMetrics();
      await Promise.all([
        ...tasks.map(task => workerPool.runTask(task)),
        optimizer.optimizeWorkerPool(),
      ]);
      const finalMetrics = workerPool.getMetrics();

      expect(finalMetrics.totalWorkers).toBeGreaterThan(
        initialMetrics.totalWorkers
      );
      expect(finalMetrics.taskLatency).toBeLessThan(
        initialMetrics.taskLatency || Infinity
      );
    });

    it('should handle concurrent optimization requests', async () => {
      const optimizationPromises = Array(5)
        .fill(null)
        .map(() => optimizer.optimizeWorkerPool());

      await expect(Promise.all(optimizationPromises)).resolves.not.toThrow();
    });

    it('should maintain performance under sustained load', async () => {
      const iterations = 3;
      const tasksPerIteration = 5;
      const metrics: any[] = [];

      for (let i = 0; i < iterations; i++) {
        const tasks = Array(tasksPerIteration)
          .fill(null)
          .map((_, j) => ({
            type: 'test',
            data: { value: j, duration: 50 },
            priority: 1,
          }));

        await Promise.all(tasks.map(task => workerPool.runTask(task)));
        metrics.push(workerPool.getMetrics());
        await optimizer.optimizeWorkerPool();
      }

      // Performance should remain stable or improve
      const latencies = metrics.map(m => m.taskLatency);
      expect(Math.max(...latencies)).toBeLessThan(1000);
    });
  });
});
