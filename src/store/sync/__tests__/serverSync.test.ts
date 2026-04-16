import { initDB } from '@/store/persistence/indexedDB';
import { store } from '@/store/redux/store';
import { getSyncState, initSync, stopSync, updateSyncConfig } from '@/store/sync/serverSync';
import { Redis } from 'ioredis';
import { ServerSyncService, SyncOperationSchema, SyncStateSchema } from '../serverSync';

// Mock dependencies
jest.mock('../../persistence/indexedDB', () => ({
  initDB: jest.fn().mockResolvedValue(undefined),
  saveDraft: jest.fn().mockResolvedValue(undefined),
  saveAnalysisResult: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../redux/store', () => ({
  store: {
    getState: jest.fn().mockReturnValue({
      editor: { content: 'test' },
      characters: {},
      analysis: {},
      plot: {},
    }),
  },
}));

// Mock Redis
jest.mock('ioredis');

describe('Server Sync', () => {
  let mockRedis: jest.Mocked<Redis>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockRedis = new Redis() as jest.Mocked<Redis>;
    jest.spyOn(global.crypto, 'randomUUID').mockReturnValue('test-uuid');
  });

  afterEach(() => {
    stopSync();
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize with default config', async () => {
      await initSync();
      expect(initDB).toHaveBeenCalled();

      const state = getSyncState();
      expect(state.isSyncing).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should initialize with custom config', async () => {
      const customConfig = {
        interval: 5000,
        retryAttempts: 5,
      };

      await initSync(customConfig);
      expect(initDB).toHaveBeenCalled();

      // Verify sync interval is set
      jest.advanceTimersByTime(5000);
      expect(store.getState).toHaveBeenCalled();
    });
  });

  describe('Sync State Management', () => {
    it('should update sync config', async () => {
      await initSync();

      updateSyncConfig({ enabled: false });
      const state = getSyncState();
      expect(state.isSyncing).toBe(false);

      // Verify sync is stopped
      jest.advanceTimersByTime(30000);
      expect(store.getState).not.toHaveBeenCalled();
    });

    it('should handle sync errors', async () => {
      // Mock store to throw error
      (store.getState as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Sync error');
      });

      await initSync();
      jest.advanceTimersByTime(30000);

      const state = getSyncState();
      expect(state.error).toBe('Sync error');
    });
  });

  describe('Retry Logic', () => {
    it('should retry on failure', async () => {
      let callCount = 0;
      (store.getState as jest.Mock).mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          throw new Error('First attempt failed');
        }
        return {
          editor: { content: 'test' },
          characters: {},
          analysis: {},
          plot: {},
        };
      });

      await initSync({ retryAttempts: 2, retryDelay: 1000 });

      // First attempt fails
      jest.advanceTimersByTime(30000);
      expect(getSyncState().error).toBe('First attempt failed');

      // Retry succeeds
      jest.advanceTimersByTime(1000);
      expect(getSyncState().error).toBeNull();
    });

    it('should stop retrying after max attempts', async () => {
      (store.getState as jest.Mock).mockImplementation(() => {
        throw new Error('Persistent error');
      });

      await initSync({ retryAttempts: 2, retryDelay: 1000 });

      // Initial attempt + 2 retries
      jest.advanceTimersByTime(30000 + 2000);

      const state = getSyncState();
      expect(state.error).toBe('Persistent error');
    });
  });

  describe('Sync Lifecycle', () => {
    it('should maintain sync state through lifecycle', async () => {
      await initSync();

      // Start sync
      jest.advanceTimersByTime(30000);
      expect(store.getState).toHaveBeenCalled();

      // Stop sync
      stopSync();
      jest.advanceTimersByTime(30000);
      expect(store.getState).toHaveBeenCalledTimes(1);

      // Restart sync
      await initSync();
      jest.advanceTimersByTime(30000);
      expect(store.getState).toHaveBeenCalledTimes(2);
    });
  });
});

describe('ServerSyncService', () => {
  let mockRedis: jest.Mocked<Redis>;

  beforeEach(() => {
    mockRedis = new Redis() as jest.Mocked<Redis>;
    jest.spyOn(global.crypto, 'randomUUID').mockReturnValue('test-uuid');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('queueSyncOperation', () => {
    const validSyncOperation = {
      operation: 'create' as const,
      entityType: 'character' as const,
      entityId: 'test-entity',
      data: { name: 'Test Character' },
      priority: 1,
    };

    it('should queue a valid sync operation', async () => {
      mockRedis.zadd.mockResolvedValue(1);

      const result = await ServerSyncService.queueSyncOperation(validSyncOperation);

      expect(result).toMatchObject({
        id: 'test-uuid',
        ...validSyncOperation,
      });
      expect(result.timestamp).toBeInstanceOf(Date);
      expect(mockRedis.zadd).toHaveBeenCalled();
    });

    it('should throw error for invalid sync operation', async () => {
      const invalidOperation = {
        ...validSyncOperation,
        priority: 0, // Invalid: below minimum
      };

      await expect(ServerSyncService.queueSyncOperation(invalidOperation)).rejects.toThrow(
        'Validation error'
      );
    });
  });

  describe('getSyncState', () => {
    const mockSyncState = {
      lastSyncTimestamp: new Date(),
      entityType: 'character' as const,
      status: 'completed' as const,
      retryCount: 0,
    };

    it('should return sync state from cache', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockSyncState));

      const result = await ServerSyncService.getSyncState('character', 'test-entity');

      expect(result).toMatchObject(mockSyncState);
      expect(mockRedis.get).toHaveBeenCalledWith('sync:state:character:test-entity');
    });

    it('should return null for non-existent sync state', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await ServerSyncService.getSyncState('character', 'non-existent');

      expect(result).toBeNull();
    });

    it('should throw error for invalid cached sync state', async () => {
      mockRedis.get.mockResolvedValue('{"invalid": "data"}');

      await expect(ServerSyncService.getSyncState('character', 'test-entity')).rejects.toThrow(
        'Validation error'
      );
    });
  });

  describe('updateSyncState', () => {
    it('should create new sync state', async () => {
      mockRedis.get.mockResolvedValue(null);
      mockRedis.setex.mockResolvedValue('OK');

      const result = await ServerSyncService.updateSyncState('character', 'test-entity', 'pending');

      expect(result).toMatchObject({
        entityType: 'character',
        status: 'pending',
        retryCount: 0,
      });
      expect(result.lastSyncTimestamp).toBeInstanceOf(Date);
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should update existing sync state', async () => {
      const existingState = {
        lastSyncTimestamp: new Date(),
        entityType: 'character' as const,
        status: 'pending' as const,
        retryCount: 0,
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(existingState));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await ServerSyncService.updateSyncState(
        'character',
        'test-entity',
        'completed'
      );

      expect(result).toMatchObject({
        entityType: 'character',
        status: 'completed',
        retryCount: 0,
      });
      expect(result.lastSyncTimestamp).toBeInstanceOf(Date);
    });

    it('should increment retry count on failure', async () => {
      const existingState = {
        lastSyncTimestamp: new Date(),
        entityType: 'character' as const,
        status: 'pending' as const,
        retryCount: 1,
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(existingState));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await ServerSyncService.updateSyncState(
        'character',
        'test-entity',
        'failed',
        'Test error'
      );

      expect(result).toMatchObject({
        entityType: 'character',
        status: 'failed',
        retryCount: 2,
        error: 'Test error',
      });
    });
  });

  describe('processSyncQueue', () => {
    const mockOperation = {
      id: 'test-uuid',
      operation: 'create',
      entityType: 'character',
      entityId: 'test-entity',
      data: { name: 'Test Character' },
      priority: 1,
      timestamp: new Date(),
    };

    it('should process sync queue successfully', async () => {
      mockRedis.zrange.mockResolvedValue([JSON.stringify(mockOperation), '1']);
      mockRedis.get.mockResolvedValue(null);
      mockRedis.setex.mockResolvedValue('OK');
      mockRedis.zrem.mockResolvedValue(1);

      await ServerSyncService.processSyncQueue(1);

      expect(mockRedis.zrange).toHaveBeenCalledWith('sync:queue', 0, 0, 'WITHSCORES');
      expect(mockRedis.setex).toHaveBeenCalledTimes(2); // Initial in_progress + completed
      expect(mockRedis.zrem).toHaveBeenCalled();
    });

    it('should handle operation failure and retry', async () => {
      const failedState = {
        lastSyncTimestamp: new Date(),
        entityType: 'character',
        status: 'failed',
        retryCount: 1,
      };

      mockRedis.zrange.mockResolvedValue([JSON.stringify(mockOperation), '1']);
      mockRedis.get.mockResolvedValue(JSON.stringify(failedState));
      mockRedis.setex.mockResolvedValue('OK');

      await ServerSyncService.processSyncQueue(1);

      expect(mockRedis.zrem).not.toHaveBeenCalled(); // Operation should stay in queue
    });

    it('should remove operation after max retries', async () => {
      const maxRetriedState = {
        lastSyncTimestamp: new Date(),
        entityType: 'character',
        status: 'failed',
        retryCount: 3,
      };

      mockRedis.zrange.mockResolvedValue([JSON.stringify(mockOperation), '1']);
      mockRedis.get.mockResolvedValue(JSON.stringify(maxRetriedState));
      mockRedis.setex.mockResolvedValue('OK');
      mockRedis.zrem.mockResolvedValue(1);

      await ServerSyncService.processSyncQueue(1);

      expect(mockRedis.zrem).toHaveBeenCalled(); // Operation should be removed
    });
  });

  describe('schema validation', () => {
    describe('SyncOperationSchema', () => {
      it('should validate valid sync operation', () => {
        const validOperation = {
          id: 'test-uuid',
          operation: 'create' as const,
          entityType: 'character' as const,
          entityId: 'test-entity',
          data: { name: 'Test' },
          timestamp: new Date(),
          priority: 1,
        };

        const result = SyncOperationSchema.safeParse(validOperation);
        expect(result.success).toBe(true);
      });

      it('should fail for invalid sync operation', () => {
        const invalidOperation = {
          id: 'test-uuid',
          operation: 'invalid' as const, // Invalid operation type
          entityType: 'character',
          entityId: 'test-entity',
          data: { name: 'Test' },
          timestamp: new Date(),
          priority: 1,
        };

        const result = SyncOperationSchema.safeParse(invalidOperation);
        expect(result.success).toBe(false);
      });
    });

    describe('SyncStateSchema', () => {
      it('should validate valid sync state', () => {
        const validState = {
          lastSyncTimestamp: new Date(),
          entityType: 'character' as const,
          status: 'completed' as const,
          retryCount: 0,
        };

        const result = SyncStateSchema.safeParse(validState);
        expect(result.success).toBe(true);
      });

      it('should fail for invalid sync state', () => {
        const invalidState = {
          lastSyncTimestamp: new Date(),
          entityType: 'invalid' as const, // Invalid entity type
          status: 'completed',
          retryCount: -1, // Invalid retry count
        };

        const result = SyncStateSchema.safeParse(invalidState);
        expect(result.success).toBe(false);
      });
    });
  });
});
