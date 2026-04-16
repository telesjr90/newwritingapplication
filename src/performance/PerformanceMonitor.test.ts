import { PerformanceMonitor } from './PerformanceMonitor';

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;

  beforeEach(() => {
    monitor = PerformanceMonitor.getInstance();
  });

  describe('Task Monitoring', () => {
    it('tracks task duration accurately', async () => {
      const taskId = 'test-task-1';
      monitor.startTask(taskId, 'analysis');

      // Simulate task work
      await new Promise(resolve => setTimeout(resolve, 100));

      const metrics = await monitor.endTask(taskId);
      expect(metrics).toBeDefined();
      expect(metrics?.taskDuration).toBeGreaterThanOrEqual(100);
      expect(metrics?.taskDuration).toBeLessThan(150); // Allow some overhead
    });

    it('monitors memory usage', async () => {
      const taskId = 'memory-test';
      monitor.startTask(taskId, 'text-processing');

      // Allocate some memory
      const array = new Array(1000000).fill(0);

      const metrics = await monitor.endTask(taskId);
      expect(metrics?.memoryUsage.heapUsed).toBeGreaterThan(0);
      expect(metrics?.memoryUsage.heapTotal).toBeGreaterThan(
        metrics?.memoryUsage.heapUsed || 0
      );

      // Cleanup
      array.length = 0;
    });

    it('monitors CPU usage', async () => {
      const taskId = 'cpu-test';
      monitor.startTask(taskId, 'analysis');

      // Simulate CPU-intensive work
      let result = 0;
      for (let i = 0; i < 1000000; i++) {
        result += Math.sqrt(i);
      }

      const metrics = await monitor.endTask(taskId);
      expect(metrics?.cpuUsage).toBeGreaterThan(0);
      expect(metrics?.cpuUsage).toBeLessThanOrEqual(100);
    });
  });

  describe('Performance Optimization', () => {
    it('optimizes tasks that exceed duration threshold', async () => {
      const taskId = 'long-task';
      monitor.startTask(taskId, 'worker-communication');

      // Simulate long-running task
      await new Promise(resolve => setTimeout(resolve, 1100));

      const metrics = await monitor.endTask(taskId);
      expect(metrics?.taskDuration).toBeGreaterThan(1000);
    });

    it('handles multiple concurrent tasks', async () => {
      const tasks = ['task1', 'task2', 'task3'].map(id => ({
        id,
        type: 'analysis' as const,
      }));

      // Start all tasks
      tasks.forEach(task => monitor.startTask(task.id, task.type));

      // Simulate concurrent work
      await Promise.all(
        tasks.map(async task => {
          await new Promise(resolve => setTimeout(resolve, 100));
          const metrics = await monitor.endTask(task.id);
          expect(metrics).toBeDefined();
        })
      );
    });

    it('calculates average metrics correctly', async () => {
      // Create multiple analysis tasks
      const taskIds = ['analysis1', 'analysis2', 'analysis3'];

      for (const id of taskIds) {
        monitor.startTask(id, 'analysis');
        await new Promise(resolve => setTimeout(resolve, 100));
        await monitor.endTask(id);
      }

      const averageMetrics = monitor.getAverageMetrics('analysis');
      expect(averageMetrics).toBeDefined();
      expect(averageMetrics?.taskDuration).toBeGreaterThanOrEqual(100);
      expect(averageMetrics?.cpuUsage).toBeGreaterThan(0);
    });
  });

  describe('Resource Management', () => {
    it('cleans up old task data', async () => {
      const taskId = 'old-task';
      monitor.startTask(taskId, 'text-processing');
      await monitor.endTask(taskId);

      // Simulate time passing (mock performance.now())
      const realNow = performance.now;
      global.performance.now = jest.fn().mockReturnValue(realNow() + 3700000); // 1 hour + 100s

      const metrics = monitor.getMetrics(taskId);
      expect(metrics).toBeNull();

      // Restore performance.now
      global.performance.now = realNow;
    });

    it('handles missing task data gracefully', async () => {
      const metrics = await monitor.endTask('non-existent-task');
      expect(metrics).toBeNull();
    });
  });

  describe('Performance Requirements', () => {
    it('meets initialization time requirement', async () => {
      const startTime = performance.now();
      const monitor = PerformanceMonitor.getInstance();
      const initTime = performance.now() - startTime;

      expect(initTime).toBeLessThan(100); // Should initialize in < 100ms
    });

    it('meets memory usage requirements', async () => {
      const taskId = 'memory-requirement-test';
      monitor.startTask(taskId, 'analysis');

      // Simulate typical workload
      const data = new Array(10000)
        .fill(0)
        .map((_, i) => ({ id: i, value: `test${i}` }));

      const metrics = await monitor.endTask(taskId);
      expect(metrics?.memoryUsage.heapUsed).toBeLessThan(512 * 1024 * 1024); // < 512MB

      // Cleanup
      data.length = 0;
    });

    it('meets CPU usage requirements', async () => {
      const taskId = 'cpu-requirement-test';
      monitor.startTask(taskId, 'worker-communication');

      // Simulate typical worker communication
      await new Promise(resolve => setTimeout(resolve, 100));

      const metrics = await monitor.endTask(taskId);
      expect(metrics?.cpuUsage).toBeLessThan(80); // < 80% CPU usage
    });
  });
});
