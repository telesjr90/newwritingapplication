import { AnalysisResult } from '../../types/analysis';

export interface CacheConfig {
  maxMemoryMB: number;
  cleanupInterval: number;
  ttl: number;
  persistThreshold: number;
}

export interface CachedItem<T = AnalysisResult> {
  key: string;
  value: T;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
  size: number;
  metadata: {
    projectId: string;
    isPrivate: boolean;
    version: string;
  };
}

export interface CacheStats {
  memoryUsage: number;
  itemCount: number;
  hitRate: number;
  missRate: number;
  evictionCount: number;
}

export interface CacheStorage {
  get(key: string): Promise<CachedItem | null>;
  set(key: string, item: CachedItem): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  maxMemoryMB: 50,
  cleanupInterval: 300_000, // 5 minutes
  ttl: 3_600_000, // 1 hour
  persistThreshold: 102_400, // 100KB
};
