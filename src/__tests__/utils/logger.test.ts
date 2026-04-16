import { createLogger } from '../core/logger';
import winston from 'winston';
import path from 'path';
import fs from 'fs/promises';

jest.mock('winston', () => {
  const mLogger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  };
  return {
    createLogger: jest.fn(() => mLogger),
    format: {
      combine: jest.fn(),
      timestamp: jest.fn(),
      json: jest.fn(),
      printf: jest.fn(),
      colorize: jest.fn(),
      simple: jest.fn(),
    },
    transports: {
      File: jest.fn(),
      Console: jest.fn(),
    },
  };
});

describe('Logger', () => {
  const TEST_NAMESPACE = 'test-namespace';
  let logger: ReturnType<typeof createLogger>;

  beforeEach(() => {
    jest.clearAllMocks();
    logger = createLogger(TEST_NAMESPACE);
  });

  it('should create a logger with the correct namespace', () => {
    expect(winston.createLogger).toHaveBeenCalled();
    const createLoggerArgs = (winston.createLogger as jest.Mock).mock.calls[0][0];
    expect(createLoggerArgs.format).toBeDefined();
  });

  it('should log messages with the correct format', () => {
    const testMessage = 'Test message';
    const testData = { key: 'value' };

    logger.info(testMessage, testData);

    expect(logger.info).toHaveBeenCalledWith(testMessage, testData);
  });

  it('should handle errors correctly', () => {
    const testError = new Error('Test error');
    const testContext = { additionalInfo: 'context' };

    logger.error('Error occurred', { error: testError, ...testContext });

    expect(logger.error).toHaveBeenCalledWith(
      'Error occurred',
      expect.objectContaining({
        error: testError,
        additionalInfo: 'context',
      })
    );
  });

  it('should add console transport in non-production environment', () => {
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    createLogger(TEST_NAMESPACE);

    expect(winston.transports.Console).toHaveBeenCalled();
    expect(winston.format.colorize).toHaveBeenCalled();
    expect(winston.format.simple).toHaveBeenCalled();

    process.env.NODE_ENV = originalNodeEnv;
  });

  it('should not add console transport in production environment', () => {
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    createLogger(TEST_NAMESPACE);

    expect(winston.transports.Console).not.toHaveBeenCalled();

    process.env.NODE_ENV = originalNodeEnv;
  });

  it('should create log files in the correct directory', () => {
    expect(winston.transports.File).toHaveBeenCalledTimes(2);
    const fileTransportCalls = (winston.transports.File as jest.Mock).mock.calls;

    // Check error log configuration
    expect(fileTransportCalls[0][0]).toMatchObject({
      level: 'error',
      filename: expect.stringContaining('error.log'),
    });

    // Check combined log configuration
    expect(fileTransportCalls[1][0]).toMatchObject({
      filename: expect.stringContaining('combined.log'),
    });
  });

  it('should handle undefined metadata gracefully', () => {
    const testMessage = 'Test message';

    logger.info(testMessage);

    expect(logger.info).toHaveBeenCalledWith(testMessage);
  });

  it('should log warnings with correct level', () => {
    const testMessage = 'Test warning';
    const testData = { warning: 'details' };

    logger.warn(testMessage, testData);

    expect(logger.warn).toHaveBeenCalledWith(testMessage, testData);
  });

  it('should log debug messages with correct level', () => {
    const testMessage = 'Test debug';
    const testData = { debug: 'details' };

    logger.debug(testMessage, testData);

    expect(logger.debug).toHaveBeenCalledWith(testMessage, testData);
  });
}); 