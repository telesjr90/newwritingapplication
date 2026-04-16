// Storage Configuration
export interface StorageConfig {
  maxDocumentSize: number; // 500MB
  segmentSize: number; // words per segment
  cacheSize: number; // 50MB memory cache
  cleanupThreshold: number; // when to trigger cleanup
  retryAttempts: number; // for failed operations
}

// Document Types
export interface Document {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  size: number;
  segments: DocumentSegment[];
  metadata: DocumentMetadata;
}

export interface DocumentSegment {
  id: string;
  documentId: string;
  index: number;
  content: string;
  wordCount: number;
  checksum: string;
  lastAccessed: number;
  isLoaded: boolean;
}

export interface DocumentMetadata {
  wordCount: number;
  segmentCount: number;
  lastAnalyzed: number;
  version: number;
  checksum: string;
  status: DocumentStatus;
}

// Cache Types
export interface CacheEntry<T> {
  data: T;
  size: number;
  lastAccessed: number;
  expiresAt: number;
}

export interface CacheMetrics {
  totalSize: number;
  entryCount: number;
  hitRate: number;
  missRate: number;
  evictionCount: number;
}

// Storage Metrics
export interface StorageMetrics {
  totalSize: number;
  documentCount: number;
  segmentCount: number;
  cacheMetrics: CacheMetrics;
  operationMetrics: OperationMetrics;
}

export interface OperationMetrics {
  reads: {
    count: number;
    totalTime: number;
    errors: number;
  };
  writes: {
    count: number;
    totalTime: number;
    errors: number;
  };
  cache: {
    hits: number;
    misses: number;
    evictions: number;
  };
}

// Status and Error Types
export type DocumentStatus =
  | 'active'
  | 'archived'
  | 'corrupted'
  | 'analyzing'
  | 'syncing';

export interface StorageError extends Error {
  code: StorageErrorCode;
  operation: 'read' | 'write' | 'delete' | 'cache';
  documentId?: string;
  segmentId?: string;
  retryable: boolean;
}

export type StorageErrorCode =
  | 'quota_exceeded'
  | 'invalid_segment'
  | 'corrupt_data'
  | 'cache_full'
  | 'operation_timeout'
  | 'concurrent_modification';

// Event Types
export interface StorageEvent {
  type: StorageEventType;
  documentId: string;
  segmentId?: string;
  timestamp: number;
  data?: any;
}

export type StorageEventType =
  | 'segment_loaded'
  | 'segment_unloaded'
  | 'cache_eviction'
  | 'cleanup_started'
  | 'cleanup_completed'
  | 'error_occurred';
