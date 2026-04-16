export interface SyncConfig {
    interval: number;
    retryAttempts: number;
    maxBatchSize?: number;
    timeout?: number;
}

export interface SyncResult {
    success: boolean;
    timestamp: number;
    changes?: Array<{
        id: string;
        type: 'update' | 'delete';
        data?: unknown;
    }>;
}

export interface QueuedOperation {
    id: string;
    type: 'update' | 'delete';
    data?: unknown;
    timestamp: number;
    retryCount: number;
}

export interface DeviceInfo {
    id: string;
    platform: string;
    version: string;
    capabilities?: string[];
}

export interface ValidationResult {
    isValid: boolean;
    error?: string;
}

export class SyncError extends Error {
    constructor(
        message: string,
        public code: 'NETWORK' | 'VALIDATION' | 'TIMEOUT',
        public retryable: boolean
    ) {
        super(message);
        this.name = 'SyncError';
    }
} 