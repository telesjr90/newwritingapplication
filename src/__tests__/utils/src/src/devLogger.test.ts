import { DevLogger } from '../devLogger';
import winston from 'winston';

jest.mock('winston', () => ({
  createLogger: jest.fn().mockReturnValue({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  }),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    printf: jest.fn(),
    colorize: jest.fn(),
  },
  transports: {
    Console: jest.fn(),
    File: jest.fn(),
  },
}));

describe('DevLogger', () => {
  let devLogger: DevLogger;
  let mockWinstonLogger: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockWinstonLogger = winston.createLogger();
    devLogger = new DevLogger();
  });

  describe('basic logging', () => {
    it('should log info messages', () => {
      const message = 'Test info message';
      const context = { key: 'value' };

      devLogger.info(message, context);

      expect(mockWinstonLogger.info).toHaveBeenCalledWith(
        message,
        expect.objectContaining(context)
      );
    });

    it('should log warning messages', () => {
      const message = 'Test warning message';
      const context = { key: 'value' };

      devLogger.warn(message, context);

      expect(mockWinstonLogger.warn).toHaveBeenCalledWith(
        message,
        expect.objectContaining(context)
      );
    });

    it('should log error messages', () => {
      const message = 'Test error message';
      const error = new Error('Test error');
      const context = { key: 'value' };

      devLogger.error(message, error);

      expect(mockWinstonLogger.error).toHaveBeenCalledWith(
        message,
        expect.objectContaining({
          error: expect.objectContaining({
            message: error.message,
            stack: error.stack,
          }),
        })
      );
    });

    it('should log debug messages', () => {
      const message = 'Test debug message';
      const context = { key: 'value' };

      devLogger.debug(message, context);

      expect(mockWinstonLogger.debug).toHaveBeenCalledWith(
        message,
        expect.objectContaining(context)
      );
    });
  });

  describe('context handling', () => {
    it('should include timestamp in log context', () => {
      const message = 'Test message';
      
      devLogger.info(message);

      expect(mockWinstonLogger.info).toHaveBeenCalledWith(
        message,
        expect.objectContaining({
          timestamp: expect.any(String),
        })
      );
    });

    it('should merge additional context with base context', () => {
      const message = 'Test message';
      const baseContext = { service: 'test-service' };
      const additionalContext = { key: 'value' };

      devLogger = new DevLogger(baseContext);
      devLogger.info(message, additionalContext);

      expect(mockWinstonLogger.info).toHaveBeenCalledWith(
        message,
        expect.objectContaining({
          ...baseContext,
          ...additionalContext,
        })
      );
    });
  });

  describe('error handling', () => {
    it('should handle errors without stack traces', () => {
      const message = 'Test error message';
      const error = { message: 'Custom error' };

      devLogger.error(message, error);

      expect(mockWinstonLogger.error).toHaveBeenCalledWith(
        message,
        expect.objectContaining({
          error: expect.objectContaining({
            message: error.message,
          }),
        })
      );
    });

    it('should handle non-error objects', () => {
      const message = 'Test error message';
      const error = { code: 'CUSTOM_ERROR' };

      devLogger.error(message, error);

      expect(mockWinstonLogger.error).toHaveBeenCalledWith(
        message,
        expect.objectContaining({
          error,
        })
      );
    });
  });
}); 