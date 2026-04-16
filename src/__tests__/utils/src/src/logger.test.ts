import { createLogger, LogCategory, Logger, LogLevel } from '../logger';

describe('Logger', () => {
  let logger: Logger;
  let originalConsole: typeof console;
  const mockTimestamp = '2024-01-01T00:00:00.000Z';

  beforeEach(() => {
    // Save original console methods
    originalConsole = { ...console };
    // Mock console methods
    console.debug = jest.fn();
    console.info = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();

    // Mock Date.prototype.toISOString
    const mockDate = new Date(mockTimestamp);
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate);

    // Get logger instance
    logger = Logger.getInstance();
  });

  afterEach(() => {
    // Restore console methods
    console = { ...originalConsole };
    // Clear all mocks
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('getInstance', () => {
    it('should return the same instance on multiple calls', () => {
      const instance1 = Logger.getInstance();
      const instance2 = Logger.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('configure', () => {
    it('should update logger configuration', () => {
      logger.configure({ minLevel: 'warn', showTimestamp: false });
      logger.info('ui', 'test message');
      expect(console.info).not.toHaveBeenCalled();

      logger.warn('ui', 'test warning');
      expect(console.warn).toHaveBeenCalled();
      expect(console.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(mockTimestamp)
      );
    });

    it('should use custom formatter when provided', () => {
      const mockFormatter = jest.fn((level, category, message) =>
        `CUSTOM ${level} [${category}] ${message}`
      );
      logger.configure({ formatter: mockFormatter });

      logger.info('ui', 'test message');
      expect(mockFormatter).toHaveBeenCalledWith('info', 'ui', 'test message');
      expect(console.info).toHaveBeenCalledWith(
        'CUSTOM info [ui] test message',
        ''
      );
    });
  });

  describe('logging methods', () => {
    const testCases: Array<[LogLevel, LogCategory, string]> = [
      ['debug', 'ui', 'debug message'],
      ['info', 'worker', 'info message'],
      ['warn', 'analysis', 'warning message'],
      ['error', 'system', 'error message']
    ];

    test.each(testCases)(
      'should log %s message with category %s',
      (level, category, message) => {
        const consoleMock = console[level as keyof typeof console] as jest.Mock;
        logger[level](category, message);

        expect(consoleMock).toHaveBeenCalledWith(
          expect.stringContaining(mockTimestamp),
          expect.any(String)
        );
        expect(consoleMock).toHaveBeenCalledWith(
          expect.stringContaining(level.toUpperCase()),
          expect.any(String)
        );
        expect(consoleMock).toHaveBeenCalledWith(
          expect.stringContaining(`[${category}]`),
          expect.any(String)
        );
        expect(consoleMock).toHaveBeenCalledWith(
          expect.stringContaining(message),
          expect.any(String)
        );
      }
    );

    it('should include error stack trace for error logs', () => {
      const error = new Error('test error');
      logger.error('system', 'error occurred', error);
      expect(console.error).toHaveBeenCalledWith(error.stack);
    });
  });

  describe('createLogger', () => {
    it('should create a logger instance for a specific category', () => {
      const uiLogger = createLogger('ui');
      const testMessage = 'test message';

      uiLogger.info(testMessage);
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining('[ui]'),
        expect.any(String)
      );
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining(testMessage),
        expect.any(String)
      );
    });

    it('should maintain category across all log levels', () => {
      const workerLogger = createLogger('worker');
      const testMessage = 'test message';

      workerLogger.debug(testMessage);
      workerLogger.info(testMessage);
      workerLogger.warn(testMessage);
      workerLogger.error(testMessage);

      ['debug', 'info', 'warn', 'error'].forEach(level => {
        expect(console[level as keyof typeof console]).toHaveBeenCalledWith(
          expect.stringContaining('[worker]'),
          expect.any(String)
        );
      });
    });
  });
});
