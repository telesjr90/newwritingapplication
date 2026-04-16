import { join } from 'path';
import winston from 'winston';
import { Logger } from '../../logging/logger';

jest.mock('electron', () => ({
  app: {
    getPath: jest.fn(() => '/mock/path'),
  },
}));

describe('Logger', () => {
  let consoleTransportSpy: jest.SpyInstance;
  let fileTransportSpy: jest.SpyInstance;

  beforeEach(() => {
    // Reset the singleton instance
    (Logger as any).instance = undefined;

    // Spy on winston transports
    consoleTransportSpy = jest.spyOn(winston.transports, 'Console');
    fileTransportSpy = jest.spyOn(winston.transports, 'File');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a singleton instance', () => {
    const logger1 = Logger.getInstance();
    const logger2 = Logger.getInstance();
    expect(logger1).toBe(logger2);
  });

  it('should configure file transports correctly', () => {
    Logger.getInstance();

    expect(fileTransportSpy).toHaveBeenCalledTimes(2);
    expect(fileTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: join('/mock/path', 'logs', 'error.log'),
        level: 'error',
      })
    );
    expect(fileTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: join('/mock/path', 'logs', 'combined.log'),
      })
    );
  });

  it('should add console transport in development', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    Logger.getInstance();

    expect(consoleTransportSpy).toHaveBeenCalledTimes(1);
    expect(consoleTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        format: expect.any(Object),
      })
    );

    process.env.NODE_ENV = originalEnv;
  });

  it('should not add console transport in production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    Logger.getInstance();

    expect(consoleTransportSpy).not.toHaveBeenCalled();

    process.env.NODE_ENV = originalEnv;
  });

  describe('logging methods', () => {
    let logSpy: jest.SpyInstance;

    beforeEach(() => {
      const logger = Logger.getInstance();
      logSpy = jest.spyOn(logger, 'log');
    });

    it('should log error messages', () => {
      Logger.error('Test error', { context: 'test' });
      expect(logSpy).toHaveBeenCalledWith('error', 'Test error', { context: 'test' });
    });

    it('should log warn messages', () => {
      Logger.warn('Test warning', { context: 'test' });
      expect(logSpy).toHaveBeenCalledWith('warn', 'Test warning', { context: 'test' });
    });

    it('should log info messages', () => {
      Logger.info('Test info', { context: 'test' });
      expect(logSpy).toHaveBeenCalledWith('info', 'Test info', { context: 'test' });
    });

    it('should log debug messages', () => {
      Logger.debug('Test debug', { context: 'test' });
      expect(logSpy).toHaveBeenCalledWith('debug', 'Test debug', { context: 'test' });
    });
  });
});
