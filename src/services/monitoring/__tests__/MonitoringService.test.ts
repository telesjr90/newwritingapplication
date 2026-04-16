import { analysisLogger } from '../../analysis/logging/AnalysisLogger';
import MonitoringService from '../MonitoringService';

jest.mock('../../analysis/logging/AnalysisLogger');

describe('MonitoringService', () => {
  let monitoringService: MonitoringService;

  beforeEach(() => {
    jest.useFakeTimers();
    monitoringService = new MonitoringService({
      cpu: {
        maxUsage: 70,
        maxLoad: 4,
      },
      memory: {
        maxUsage: 75,
        maxHeapUsage: 70,
      },
    });
  });

  afterEach(() => {
    monitoringService.stop();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default config when no config provided', () => {
      const defaultService = new MonitoringService();
      expect(defaultService['alertConfig']).toBeDefined();
      expect(defaultService['alertConfig'].cpu.maxUsage).toBe(80);
    });

    it('should initialize with custom config', () => {
      expect(monitoringService['alertConfig'].cpu.maxUsage).toBe(70);
      expect(monitoringService['alertConfig'].memory.maxUsage).toBe(75);
    });

    it('should start monitoring interval', () => {
      expect(monitoringService['checkInterval']).toBeDefined();
    });
  });

  describe('metric collection', () => {
    beforeEach(() => {
      // Mock process.cpuUsage
      jest.spyOn(process, 'cpuUsage').mockReturnValue({
        user: 100000,
        system: 50000,
      });

      // Mock process.memoryUsage
      jest.spyOn(process, 'memoryUsage').mockReturnValue({
        rss: 100000000,
        heapTotal: 50000000,
        heapUsed: 30000000,
        external: 10000000,
        arrayBuffers: 5000000,
      });

      // Mock process.uptime
      jest.spyOn(process, 'uptime').mockReturnValue(3600);
    });

    it('should collect system metrics', async () => {
      const metricsCallback = jest.fn();
      monitoringService.on('metrics_updated', metricsCallback);

      await monitoringService['collectMetrics']();

      expect(metricsCallback).toHaveBeenCalled();
      const metrics = monitoringService.getMetrics();
      expect(metrics.cpu).toBeDefined();
      expect(metrics.memory).toBeDefined();
      expect(metrics.process).toBeDefined();
    });

    it('should calculate CPU usage correctly', async () => {
      await monitoringService['collectMetrics']();
      const metrics = monitoringService.getMetrics();
      expect(metrics.cpu.usage).toBeGreaterThan(0);
    });

    it('should calculate memory usage correctly', async () => {
      await monitoringService['collectMetrics']();
      const metrics = monitoringService.getMetrics();
      expect(metrics.memory.used).toBe(30000000);
      expect(metrics.memory.free).toBe(20000000);
    });
  });

  describe('health checking', () => {
    it('should emit alerts for high CPU usage', () => {
      const alertCallback = jest.fn();
      monitoringService.on('alert', alertCallback);

      // Simulate high CPU usage
      monitoringService['metrics'].cpu.usage = 80;
      monitoringService['checkHealth']();

      expect(alertCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cpu_high_usage',
        })
      );
    });

    it('should emit alerts for high memory usage', () => {
      const alertCallback = jest.fn();
      monitoringService.on('alert', alertCallback);

      // Simulate high memory usage
      monitoringService['metrics'].memory = {
        total: 100,
        used: 80,
        free: 20,
        heapTotal: 90,
        heapUsed: 85,
      };
      monitoringService['checkHealth']();

      expect(alertCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'memory_high_usage',
        })
      );
    });

    it('should emit alerts for high error rates', () => {
      const alertCallback = jest.fn();
      monitoringService.on('alert', alertCallback);

      // Add service with high error rate
      monitoringService.updateServiceHealth('test-service', {
        status: 'degraded',
        metrics: {
          errorRate: 15,
          responseTime: 100,
          successRate: 85,
        },
      });

      monitoringService['checkHealth']();

      expect(alertCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'service_error_rate',
        })
      );
    });
  });

  describe('service health management', () => {
    it('should update service health', () => {
      const healthCallback = jest.fn();
      monitoringService.on('service_health_updated', healthCallback);

      monitoringService.updateServiceHealth('test-service', {
        status: 'healthy',
        metrics: {
          responseTime: 100,
          errorRate: 0,
          successRate: 100,
        },
      });

      expect(healthCallback).toHaveBeenCalled();
      const health = monitoringService.getServiceHealth('test-service');
      expect(health?.status).toBe('healthy');
    });

    it('should merge partial health updates', () => {
      monitoringService.updateServiceHealth('test-service', {
        status: 'healthy',
        metrics: {
          responseTime: 100,
          errorRate: 0,
          successRate: 100,
        },
      });

      monitoringService.updateServiceHealth('test-service', {
        status: 'degraded',
      });

      const health = monitoringService.getServiceHealth('test-service');
      expect(health?.status).toBe('degraded');
      expect(health?.metrics.responseTime).toBe(100);
    });
  });

  describe('error handling', () => {
    it('should handle uncaught exceptions', () => {
      const error = new Error('Test error');
      const alertCallback = jest.fn();
      monitoringService.on('alert', alertCallback);

      monitoringService['handleUncaughtException'](error);

      expect(alertCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'uncaught_exception',
          data: expect.objectContaining({
            error: 'Test error',
          }),
        })
      );
      expect(analysisLogger.error).toHaveBeenCalled();
    });

    it('should handle unhandled rejections', () => {
      const error = new Error('Test rejection');
      const alertCallback = jest.fn();
      monitoringService.on('alert', alertCallback);

      monitoringService['handleUnhandledRejection'](error);

      expect(alertCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'unhandled_rejection',
        })
      );
      expect(analysisLogger.error).toHaveBeenCalled();
    });
  });

  describe('periodic monitoring', () => {
    it('should run periodic health checks', () => {
      const healthCallback = jest.fn();
      monitoringService.on('health_checked', healthCallback);

      jest.advanceTimersByTime(60000);

      expect(healthCallback).toHaveBeenCalled();
    });

    it('should stop monitoring when stopped', () => {
      const healthCallback = jest.fn();
      monitoringService.on('health_checked', healthCallback);

      monitoringService.stop();
      jest.advanceTimersByTime(60000);

      expect(healthCallback).not.toHaveBeenCalled();
    });
  });

  describe('configuration management', () => {
    it('should update alert configuration', () => {
      monitoringService.updateAlertConfig({
        cpu: {
          maxUsage: 90,
        },
      });

      expect(monitoringService['alertConfig'].cpu.maxUsage).toBe(90);
      expect(monitoringService['alertConfig'].cpu.maxLoad).toBe(4); // Preserved from initial config
    });

    it('should preserve unmodified config values', () => {
      const originalConfig = { ...monitoringService['alertConfig'] };
      monitoringService.updateAlertConfig({
        memory: {
          maxUsage: 95,
        },
      });

      expect(monitoringService['alertConfig'].cpu).toEqual(originalConfig.cpu);
      expect(monitoringService['alertConfig'].memory.maxUsage).toBe(95);
    });
  });
});
