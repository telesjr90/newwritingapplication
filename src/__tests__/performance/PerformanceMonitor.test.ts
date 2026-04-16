import { PerformanceMonitor } from '../../performance/PerformanceMonitor';
import os from 'os';

jest.mock('os', () => ({
  totalmem: jest.fn(() => 16000000000), // 16GB
  freemem: jest.fn(() => 8000000000),   // 8GB
  cpus: jest.fn(() => Array(4).fill({ speed: 2500 })), // 4 cores
  uptime: jest.fn(() => 3600), // 1 hour
}));

jest.mock('../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    monitor = new PerformanceMonitor();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('initialization', () => {
    it('should initialize with default values', () => {
      expect(monitor['metrics'].size).toBeGreaterThan(0);
      expect(monitor['timers'].size).toBe(0);
    });

    it('should start monitoring on initialization', () => {
      const metrics = monitor.getMetricHistory('cpu.usage');
      expect(metrics.length).toBeGreaterThan(0);
    });
  });

  describe('timer management', () => {
    it('should track timer duration correctly', () => {
      const timerName = 'test-timer';
      monitor.startTimer(timerName);
      
      jest.advanceTimersByTime(1000); // Advance 1 second
      
      const duration = monitor.endTimer(timerName);
      expect(duration).toBe(1000);
    });

    it('should handle missing timer gracefully', () => {
      const duration = monitor.endTimer('non-existent-timer');
      expect(duration).toBe(0);
    });

    it('should record timer metrics', () => {
      const timerName = 'test-timer';
      monitor.startTimer(timerName);
      jest.advanceTimersByTime(1000);
      monitor.endTimer(timerName);

      const metrics = monitor.getMetricHistory(`timer.${timerName}`);
      expect(metrics.length).toBeGreaterThan(0);
      expect(metrics[metrics.length - 1].value).toBe(1000);
    });
  });

  describe('metric recording', () => {
    it('should record metrics with timestamps', () => {
      const metricName = 'test-metric';
      const value = 42;

      monitor.recordMetric(metricName, value);

      const metrics = monitor.getMetricHistory(metricName);
      expect(metrics.length).toBe(1);
      expect(metrics[0].value).toBe(value);
      expect(metrics[0].timestamp).toBeDefined();
    });

    it('should limit the number of stored snapshots', () => {
      const metricName = 'test-metric';
      const maxSnapshots = monitor['maxSnapshots'];

      // Record more metrics than the limit
      for (let i = 0; i < maxSnapshots + 10; i++) {
        monitor.recordMetric(metricName, i);
      }

      const metrics = monitor.getMetricHistory(metricName);
      expect(metrics.length).toBe(maxSnapshots);
      // Should keep the most recent values
      expect(metrics[metrics.length - 1].value).toBe(maxSnapshots + 9);
    });
  });

  describe('resource metrics', () => {
    it('should calculate CPU usage', async () => {
      const metrics = await monitor.getMetrics();
      expect(metrics.cpuUsage).toBeGreaterThanOrEqual(0);
      expect(metrics.cpuUsage).toBeLessThanOrEqual(100);
    });

    it('should track memory usage', async () => {
      const metrics = await monitor.getMetrics();
      expect(metrics.memoryUsageMb).toBeGreaterThan(0);
    });

    it('should update metrics periodically', async () => {
      const initialMetrics = await monitor.getMetrics();
      
      // Simulate memory usage change
      const mockMemoryUsage = { heapUsed: 1000000000 }; // 1GB
      jest.spyOn(process, 'memoryUsage').mockReturnValue(mockMemoryUsage as any);
      
      jest.advanceTimersByTime(1000); // Advance past the update interval
      
      const updatedMetrics = await monitor.getMetrics();
      expect(updatedMetrics.memoryUsageMb).not.toBe(initialMetrics.memoryUsageMb);
    });
  });

  describe('error handling', () => {
    it('should handle CPU usage calculation errors', async () => {
      jest.spyOn(process, 'cpuUsage').mockImplementation(() => {
        throw new Error('CPU usage error');
      });

      const metrics = await monitor.getMetrics();
      expect(metrics.cpuUsage).toBe(0); // Should default to 0 on error
    });

    it('should handle memory usage errors gracefully', async () => {
      jest.spyOn(process, 'memoryUsage').mockImplementation(() => {
        throw new Error('Memory usage error');
      });

      const metrics = await monitor.getMetrics();
      expect(metrics.memoryUsageMb).toBeGreaterThanOrEqual(0);
    });
  });

  describe('cleanup', () => {
    it('should clear all metrics and timers', async () => {
      monitor.recordMetric('test-metric', 42);
      monitor.startTimer('test-timer');

      await monitor.cleanup();

      expect(monitor['metrics'].size).toBe(0);
      expect(monitor['timers'].size).toBe(0);
    });

    it('should handle cleanup errors gracefully', async () => {
      // Simulate an error during cleanup
      jest.spyOn(monitor['metrics'], 'clear').mockImplementation(() => {
        throw new Error('Cleanup error');
      });

      await expect(monitor.cleanup()).rejects.toThrow('Cleanup error');
    });
  });
}); 