import {
  loggingService,
  LogLevel,
} from '../../../infrastructure/observability/logging/logging-service';

describe('LoggingService', () => {
  beforeEach(() => {
    loggingService.clearLogs();
    jest.spyOn(console, 'debug').mockImplementation();
    jest.spyOn(console, 'info').mockImplementation();
    jest.spyOn(console, 'warn').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create log entries with correct structure', () => {
    const testMessage = 'Test log message';
    const testContext = { key: 'value' };
    const testError = new Error('Test error');

    loggingService.debug(testMessage, testContext);
    loggingService.info(testMessage, testContext);
    loggingService.warn(testMessage, testContext);
    loggingService.error(testMessage, testError, testContext);

    const logs = loggingService.getLogEntries();
    expect(logs).toHaveLength(4);

    logs.forEach(log => {
      expect(log).toMatchObject({
        id: expect.any(String),
        timestamp: expect.any(String),
        message: testMessage,
        context: testContext,
      });
    });

    expect(logs[0].level).toBe(LogLevel.DEBUG);
    expect(logs[1].level).toBe(LogLevel.INFO);
    expect(logs[2].level).toBe(LogLevel.WARN);
    expect(logs[3].level).toBe(LogLevel.ERROR);
    expect(logs[3].error).toBe(testError);
  });

  it('should limit the number of log entries', () => {
    const maxEntries = 1000;
    const extraEntries = 100;

    // Create more entries than the limit
    for (let i = 0; i < maxEntries + extraEntries; i++) {
      loggingService.info(`Log entry ${i}`);
    }

    const logs = loggingService.getLogEntries();
    expect(logs).toHaveLength(maxEntries);

    // Verify we kept the most recent logs
    const lastLog = logs[logs.length - 1];
    expect(lastLog.message).toBe(`Log entry ${maxEntries + extraEntries - 1}`);
  });

  it('should log to console in development environment', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    const testMessage = 'Test console log';
    const testContext = { key: 'value' };
    const testError = new Error('Test console error');

    loggingService.debug(testMessage, testContext);
    expect(console.debug).toHaveBeenCalledWith(testMessage, testContext, '');

    loggingService.info(testMessage, testContext);
    expect(console.info).toHaveBeenCalledWith(testMessage, testContext, '');

    loggingService.warn(testMessage, testContext);
    expect(console.warn).toHaveBeenCalledWith(testMessage, testContext, '');

    loggingService.error(testMessage, testError, testContext);
    expect(console.error).toHaveBeenCalledWith(
      testMessage,
      testContext,
      testError
    );

    process.env.NODE_ENV = originalEnv;
  });

  it('should not log to console in production environment', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    loggingService.info('Test production log');
    expect(console.info).not.toHaveBeenCalled();

    process.env.NODE_ENV = originalEnv;
  });

  it('should clear logs when requested', () => {
    loggingService.info('Test log 1');
    loggingService.info('Test log 2');
    expect(loggingService.getLogEntries()).toHaveLength(2);

    loggingService.clearLogs();
    expect(loggingService.getLogEntries()).toHaveLength(0);
  });
});
