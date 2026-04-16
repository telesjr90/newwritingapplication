import { initDB, saveAnalysisResult, saveDraft } from '@/store/persistence/indexedDB';
import { store } from '@/store/redux/store';
import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { rateLimit } from 'express-rate-limit';
import { Redis } from 'ioredis';
import { z } from 'zod';

interface SyncConfig {
  enabled: boolean;
  interval: number;
  retryAttempts: number;
  retryDelay: number;
}

interface SyncState {
  lastSync: string | null;
  isSyncing: boolean;
  error: string | null;
  pendingChanges: Array<{
    type: 'create' | 'update' | 'delete';
    entity: string;
    id: string;
    data?: any;
    timestamp: string;
  }>;
}

const syncState: SyncState = {
  lastSync: null,
  isSyncing: false,
  error: null,
  pendingChanges: [],
};

const defaultConfig: SyncConfig = {
  enabled: true,
  interval: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 5000, // 5 seconds
};

let syncConfig: SyncConfig = { ...defaultConfig };
let syncInterval: NodeJS.Timeout | null = null;

// Sync State Schema
export const SyncStateSchema = z.object({
  lastSyncTimestamp: z.date(),
  entityType: z.enum(['character', 'inventory', 'quest', 'achievement']),
  status: z.enum(['pending', 'in_progress', 'completed', 'failed']),
  retryCount: z.number().int().min(0),
  error: z.string().optional(),
});

export type SyncState = z.infer<typeof SyncStateSchema>;

// Sync Operation Schema
export const SyncOperationSchema = z.object({
  id: z.string().uuid(),
  operation: z.enum(['create', 'update', 'delete']),
  entityType: z.enum(['character', 'inventory', 'quest', 'achievement']),
  entityId: z.string(),
  data: z.record(z.unknown()),
  timestamp: z.date(),
  priority: z.number().int().min(1).max(5),
});

export type SyncOperation = z.infer<typeof SyncOperationSchema>;

// Redis Configuration
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
});

// Rate Limiting Configuration
export const syncRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 50, // limit each IP to 50 sync operations per minute
});

// OpenAPI Registry
const registry = new OpenAPIRegistry();
registry.register('SyncState', SyncStateSchema);
registry.register('SyncOperation', SyncOperationSchema);

// Initialize sync
export async function initSync(config: Partial<SyncConfig> = {}) {
  syncConfig = { ...defaultConfig, ...config };
  await initDB(); // Ensure IndexedDB is initialized

  if (syncConfig.enabled) {
    startSync();
  }
}

// Start sync interval
function startSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
  }

  syncInterval = setInterval(async () => {
    await syncWithServer();
  }, syncConfig.interval);

  // Initial sync
  syncWithServer().catch(console.error);
}

// Stop sync
export function stopSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

// Main sync function
async function syncWithServer() {
  if (syncState.isSyncing) {
    return;
  }

  try {
    syncState.isSyncing = true;

    // Get state from Redux store
    const state = store.getState();

    // Sync each entity type
    await Promise.all([
      syncEntities('drafts', state.editor),
      syncEntities('characters', state.characters),
      syncEntities('analysis', state.analysis),
      syncEntities('plot', state.plot),
    ]);

    syncState.lastSync = new Date().toISOString();
    syncState.error = null;
  } catch (error) {
    syncState.error = error instanceof Error ? error.message : 'Unknown sync error';
    await retrySync();
  } finally {
    syncState.isSyncing = false;
  }
}

// Retry logic
async function retrySync(attempts = 0) {
  if (attempts >= syncConfig.retryAttempts) {
    console.error('Max retry attempts reached');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, syncConfig.retryDelay));
  await syncWithServer();
}

// Sync specific entities
async function syncEntities(entityType: string, data: any) {
  try {
    // Get changes since last sync
    const changes = await fetchServerChanges(entityType, syncState.lastSync);

    // Apply remote changes to local state
    await applyRemoteChanges(entityType, changes);

    // Push local changes to server
    const localChanges = getPendingChanges(entityType);
    await pushLocalChanges(entityType, localChanges);

    // Update local storage
    if (entityType === 'drafts') {
      await saveDraft(data);
    } else if (entityType === 'analysis') {
      await saveAnalysisResult(data);
    }
  } catch (error) {
    console.error(`Error syncing ${entityType}:`, error);
    throw error;
  }
}

// Mock server API calls (replace with actual API calls)
async function fetchServerChanges(entityType: string, since: string | null) {
  // TODO: Implement actual API call
  return [];
}

async function pushLocalChanges(entityType: string, changes: any[]) {
  // TODO: Implement actual API call
  return true;
}

async function applyRemoteChanges(entityType: string, changes: any[]) {
  // TODO: Implement change application logic
  return true;
}

function getPendingChanges(entityType: string) {
  return syncState.pendingChanges.filter(change => change.entity === entityType);
}

// Export sync state management
export function getSyncState(): SyncState {
  return { ...syncState };
}

export function updateSyncConfig(config: Partial<SyncConfig>) {
  syncConfig = { ...syncConfig, ...config };

  if (syncConfig.enabled) {
    startSync();
  } else {
    stopSync();
  }
}

export class ServerSyncService {
  private static SYNC_STATE_TTL = 86400; // 24 hours in seconds
  private static SYNC_QUEUE_KEY = 'sync:queue';
  private static MAX_RETRY_ATTEMPTS = 3;

  static async queueSyncOperation(
    operation: Omit<SyncOperation, 'id' | 'timestamp'>
  ): Promise<SyncOperation> {
    try {
      const syncOp = SyncOperationSchema.parse({
        ...operation,
        id: crypto.randomUUID(),
        timestamp: new Date(),
      });

      // Add to Redis sorted set with priority and timestamp as score
      const score = syncOp.priority * 1000000 + syncOp.timestamp.getTime();
      await redis.zadd(this.SYNC_QUEUE_KEY, score, JSON.stringify(syncOp));

      return syncOp;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
      }
      throw error;
    }
  }

  static async getSyncState(entityType: string, entityId: string): Promise<SyncState | null> {
    const key = `sync:state:${entityType}:${entityId}`;
    const state = await redis.get(key);

    if (!state) return null;

    try {
      return SyncStateSchema.parse(JSON.parse(state));
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
      }
      throw error;
    }
  }

  static async updateSyncState(
    entityType: string,
    entityId: string,
    status: SyncState['status'],
    error?: string
  ): Promise<SyncState> {
    const key = `sync:state:${entityType}:${entityId}`;
    const currentState = await this.getSyncState(entityType, entityId);

    const newState: SyncState = {
      lastSyncTimestamp: new Date(),
      entityType: entityType as SyncState['entityType'],
      status,
      retryCount: currentState ? currentState.retryCount + (status === 'failed' ? 1 : 0) : 0,
      ...(error && { error }),
    };

    // Validate and store new state
    const validatedState = SyncStateSchema.parse(newState);
    await redis.setex(key, this.SYNC_STATE_TTL, JSON.stringify(validatedState));

    return validatedState;
  }

  static async processSyncQueue(batchSize = 10): Promise<void> {
    // Get highest priority items from queue
    const operations = await redis.zrange(this.SYNC_QUEUE_KEY, 0, batchSize - 1, 'WITHSCORES');

    for (let i = 0; i < operations.length; i += 2) {
      const operation = JSON.parse(operations[i]);
      try {
        const syncOp = SyncOperationSchema.parse(operation);

        // Update sync state to in_progress
        await this.updateSyncState(syncOp.entityType, syncOp.entityId, 'in_progress');

        // Process sync operation (implement actual sync logic here)
        // await this.performSync(syncOp);

        // Update sync state to completed
        await this.updateSyncState(syncOp.entityType, syncOp.entityId, 'completed');

        // Remove from queue
        await redis.zrem(this.SYNC_QUEUE_KEY, operations[i]);
      } catch (error) {
        const syncOp = operation as SyncOperation;
        const currentState = await this.getSyncState(syncOp.entityType, syncOp.entityId);

        if (currentState && currentState.retryCount >= this.MAX_RETRY_ATTEMPTS) {
          // Max retries reached, mark as failed
          await this.updateSyncState(
            syncOp.entityType,
            syncOp.entityId,
            'failed',
            error instanceof Error ? error.message : 'Unknown error'
          );
          await redis.zrem(this.SYNC_QUEUE_KEY, operations[i]);
        } else {
          // Update retry count and keep in queue
          await this.updateSyncState(
            syncOp.entityType,
            syncOp.entityId,
            'failed',
            error instanceof Error ? error.message : 'Unknown error'
          );
        }
      }
    }
  }
}

// Export OpenAPI specification
export const openApiSpec = registry.registerPath({
  method: 'post',
  path: '/sync',
  description: 'Queue a new sync operation',
  request: {
    body: {
      content: {
        'application/json': {
          schema: SyncOperationSchema.omit({ id: true, timestamp: true }),
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Sync operation queued successfully',
      content: {
        'application/json': {
          schema: SyncOperationSchema,
        },
      },
    },
  },
});
