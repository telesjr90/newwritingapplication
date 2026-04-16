export interface OfflineConfig {
    maxQueueSize: number;
    syncInterval: number;
}

export interface OfflineOperation {
    id: string;
    type: 'create' | 'update' | 'delete';
    data?: any;
    timestamp: number;
}

export interface OfflineState {
    isOffline: boolean;
    queueSize: number;
    lastSync?: number;
} 