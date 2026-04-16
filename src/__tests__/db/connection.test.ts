import { Database } from 'sqlite';
import { DatabaseConnection } from '../../db/connection';
import { Logger } from '../../logging/logger';

// Mock electron's app
jest.mock('electron', () => ({
  app: {
    getPath: jest.fn(() => '/mock/path'),
  },
}));

// Mock Logger
jest.mock('../../logging/logger', () => ({
  Logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

// Mock sqlite and sqlite3
jest.mock('sqlite3', () => ({
  Database: jest.fn(),
}));

jest.mock('sqlite', () => ({
  open: jest.fn().mockResolvedValue({
    run: jest.fn().mockResolvedValue(undefined),
    exec: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
  }),
}));

describe('DatabaseConnection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset the singleton instance
    (DatabaseConnection as any).instance = null;
  });

  describe('initialize', () => {
    it('should initialize database successfully', async () => {
      await DatabaseConnection.initialize();
      expect(Logger.info).toHaveBeenCalledWith(
        'Initializing database connection',
        expect.any(Object)
      );
      expect(Logger.info).toHaveBeenCalledWith('Database initialized successfully');
    });

    it('should not initialize database twice', async () => {
      await DatabaseConnection.initialize();
      await DatabaseConnection.initialize();
      expect(Logger.info).toHaveBeenCalledWith(
        'Initializing database connection',
        expect.any(Object)
      );
      expect(Logger.info).toHaveBeenCalledTimes(3); // Including schema setup log
    });

    it('should handle initialization errors', async () => {
      const error = new Error('Initialization failed');
      (require('sqlite') as any).open.mockRejectedValueOnce(error);

      await expect(DatabaseConnection.initialize()).rejects.toThrow('Database initialization failed');
      expect(Logger.error).toHaveBeenCalledWith('Failed to initialize database', { error });
    });
  });

  describe('getInstance', () => {
    it('should return the same instance', async () => {
      const instance1 = await DatabaseConnection.getInstance();
      const instance2 = await DatabaseConnection.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should initialize database if not initialized', async () => {
      const instance = await DatabaseConnection.getInstance();
      expect(instance).toBeDefined();
      expect(Logger.info).toHaveBeenCalledWith('Database initialized successfully');
    });
  });

  describe('close', () => {
    it('should close database connection', async () => {
      const instance = await DatabaseConnection.getInstance();
      await DatabaseConnection.close();
      expect(Logger.info).toHaveBeenCalledWith('Database connection closed');
    });

    it('should handle close errors', async () => {
      const error = new Error('Close failed');
      const instance = await DatabaseConnection.getInstance();
      (instance as any).close.mockRejectedValueOnce(error);

      await expect(DatabaseConnection.close()).rejects.toThrow('Failed to close database connection');
      expect(Logger.error).toHaveBeenCalledWith('Failed to close database connection', { error });
    });
  });

  describe('runWithTransaction', () => {
    let mockDb: jest.Mocked<Database>;

    beforeEach(async () => {
      mockDb = {
        run: jest.fn().mockResolvedValue(undefined),
        exec: jest.fn().mockResolvedValue(undefined),
        close: jest.fn().mockResolvedValue(undefined),
      } as any;
      (require('sqlite') as any).open.mockResolvedValue(mockDb);
      await DatabaseConnection.initialize();
    });

    it('should execute callback within transaction', async () => {
      const mockCallback = jest.fn().mockResolvedValue('result');
      const result = await DatabaseConnection.runWithTransaction(mockCallback);

      expect(mockDb.run).toHaveBeenCalledWith('BEGIN TRANSACTION');
      expect(mockCallback).toHaveBeenCalled();
      expect(mockDb.run).toHaveBeenCalledWith('COMMIT');
      expect(result).toBe('result');
    });

    it('should rollback transaction on error', async () => {
      const error = new Error('Transaction failed');
      const mockCallback = jest.fn().mockRejectedValue(error);

      await expect(DatabaseConnection.runWithTransaction(mockCallback)).rejects.toThrow(error);
      expect(mockDb.run).toHaveBeenCalledWith('BEGIN TRANSACTION');
      expect(mockDb.run).toHaveBeenCalledWith('ROLLBACK');
      expect(Logger.error).toHaveBeenCalledWith('Transaction failed, rolling back', { error });
    });
  });
});
