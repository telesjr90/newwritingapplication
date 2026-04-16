import AnalysisLogger from '../AnalysisLogger';

describe('AnalysisLogger', () => {
  let logger: AnalysisLogger;
  const mockDate = new Date('2024-01-01T00:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(mockDate);
    logger = new AnalysisLogger({
      logLevel: 'debug',
      maxLogSize: 5,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('basic logging', () => {
    it('should log messages with correct level and timestamp', () => {
      logger.info('TestComponent', 'Test message');
      const logs = logger.getRecentLogs();

      expect(logs).toHaveLength(1);
      expect(logs[0]).toEqual({
        timestamp: mockDate.toISOString(),
        level: 'info',
        component: 'TestComponent',
        message: 'Test message',
      });
    });

    it('should respect log level hierarchy', () => {
      logger.updateConfig({ logLevel: 'warn' });

      logger.debug('TestComponent', 'Debug message');
      logger.info('TestComponent', 'Info message');
      logger.warn('TestComponent', 'Warning message');
      logger.error('TestComponent', new Error('Error message'));

      const logs = logger.getRecentLogs();
      expect(logs).toHaveLength(2);
      expect(logs.map(log => log.level)).toEqual(['warn', 'error']);
    });

    it('should enforce max log size', () => {
      for (let i = 0; i < 10; i++) {
        logger.info('TestComponent', `Message ${i}`);
      }

      const logs = logger.getRecentLogs();
      expect(logs).toHaveLength(5);
      expect(logs[0].message).toBe('Message 5');
      expect(logs[4].message).toBe('Message 9');
    });
  });

  describe('error tracking', () => {
    it('should track errors with context', () => {
      const error = new Error('Test error');
      const context = { input: 'test input' };

      logger.error('TestComponent', error, context);
      const errors = logger.getErrors();

      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({
        error,
        component: 'TestComponent',
        timestamp: mockDate.toISOString(),
        context: {
          input: 'test input',
          stack: error.stack,
        },
      });
    });

    it('should disable error tracking when configured', () => {
      logger.updateConfig({ enableErrorTracking: false });
      logger.error('TestComponent', new Error('Test error'));

      expect(logger.getErrors()).toHaveLength(0);
    });
  });

  describe('performance monitoring', () => {
    beforeEach(() => {
      // Mock process.memoryUsage
      const mockMemoryUsage = {
        heapUsed: 1000000,
      };
      jest.spyOn(process, 'memoryUsage').mockReturnValue(mockMemoryUsage as any);
    });

    it('should track performance metrics', () => {
      logger.startPerformanceMarker('TestComponent', 'test_operation');

      // Simulate time passing
      jest.advanceTimersByTime(1000);

      // Mock memory increase
      jest.spyOn(process, 'memoryUsage').mockReturnValue({ heapUsed: 1500000 } as any);

      logger.endPerformanceMarker('TestComponent', 'test_operation');

      const metrics = logger.getPerformanceMetrics();
      expect(metrics).toHaveLength(1);
      expect(metrics[0]).toMatchObject({
        component: 'TestComponent',
        operation: 'test_operation',
        duration: 1000,
        memory: {
          before: 1000000,
          after: 1500000,
          diff: 500000,
        },
      });
    });

    it('should filter performance metrics by component', () => {
      logger.startPerformanceMarker('Component1', 'operation1');
      logger.endPerformanceMarker('Component1', 'operation1');
      logger.startPerformanceMarker('Component2', 'operation2');
      logger.endPerformanceMarker('Component2', 'operation2');

      const metrics = logger.getPerformanceMetrics('Component1');
      expect(metrics).toHaveLength(1);
      expect(metrics[0].component).toBe('Component1');
    });

    it('should disable performance logging when configured', () => {
      logger.updateConfig({ enablePerformanceLogging: false });
      logger.startPerformanceMarker('TestComponent', 'test_operation');
      logger.endPerformanceMarker('TestComponent', 'test_operation');

      expect(logger.getPerformanceMetrics()).toHaveLength(0);
    });
  });

  describe('log rotation', () => {
    it('should rotate logs at configured interval', () => {
      const rotationCallback = jest.fn();
      logger.on('logs_rotated', rotationCallback);

      logger.info('TestComponent', 'Test message');
      expect(logger.getRecentLogs()).toHaveLength(1);

      // Advance time to trigger rotation
      jest.advanceTimersByTime(24 * 60 * 60 * 1000);

      expect(logger.getRecentLogs()).toHaveLength(0);
      expect(rotationCallback).toHaveBeenCalledWith({
        timestamp: expect.any(String),
        logs: expect.any(Array),
      });
    });
  });

  describe('event emission', () => {
    it('should emit log events', () => {
      const logCallback = jest.fn();
      logger.on('log', logCallback);

      logger.info('TestComponent', 'Test message');
      expect(logCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'info',
          message: 'Test message',
        })
      );
    });

    it('should emit error events', () => {
      const errorCallback = jest.fn();
      logger.on('error', errorCallback);

      const error = new Error('Test error');
      logger.error('TestComponent', error);
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          error,
          component: 'TestComponent',
        })
      );
    });

    it('should emit performance events', () => {
      const performanceCallback = jest.fn();
      logger.on('performance', performanceCallback);

      logger.startPerformanceMarker('TestComponent', 'test_operation');
      logger.endPerformanceMarker('TestComponent', 'test_operation');

      expect(performanceCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          component: 'TestComponent',
          operation: 'test_operation',
        })
      );
    });
  });

  describe('data management', () => {
    it('should clear logs', () => {
      logger.info('TestComponent', 'Test message');
      logger.clearLogs();
      expect(logger.getRecentLogs()).toHaveLength(0);
    });

    it('should clear errors', () => {
      logger.error('TestComponent', new Error('Test error'));
      logger.clearErrors();
      expect(logger.getErrors()).toHaveLength(0);
    });

    it('should clear metrics', () => {
      logger.startPerformanceMarker('TestComponent', 'test_operation');
      logger.endPerformanceMarker('TestComponent', 'test_operation');
      logger.clearMetrics();
      expect(logger.getPerformanceMetrics()).toHaveLength(0);
    });
  });

  describe('configuration', () => {
    it('should update configuration', () => {
      const configCallback = jest.fn();
      logger.on('config_updated', configCallback);

      logger.updateConfig({
        logLevel: 'error',
        maxLogSize: 10,
      });

      const config = logger.getConfig();
      expect(config.logLevel).toBe('error');
      expect(config.maxLogSize).toBe(10);
      expect(configCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: 'error',
          maxLogSize: 10,
        })
      );
    });

    it('should preserve unmodified config values', () => {
      const originalConfig = logger.getConfig();
      logger.updateConfig({ logLevel: 'error' });

      const newConfig = logger.getConfig();
      expect(newConfig).toEqual({
        ...originalConfig,
        logLevel: 'error',
      });
    });
  });
});
