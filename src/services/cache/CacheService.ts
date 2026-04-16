import { DocumentChange } from '../websocket/WebSocketService';

interface CacheConfig {
  maxSize: number;
  ttl: number; // Time to live in milliseconds
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class CacheService {
  private cache: Map<string, CacheEntry<any>>;
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.cache = new Map();
    this.config = {
      maxSize: config.maxSize || 100,
      ttl: config.ttl || 5 * 60 * 1000, // 5 minutes default TTL
    };
  }

  // Get data from cache
  get<T>(key: string): T | null {
    if (!key) return null;

    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check if entry has expired
    if (Date.now() - entry.timestamp > this.config.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  // Set data in cache
  set<T>(key: string, data: T): void {
    if (!key) return;

    // Enforce cache size limit
    if (this.cache.size >= this.config.maxSize) {
      // Remove oldest entry
      const iterator = this.cache.keys();
      const firstKey = iterator.next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  // Remove data from cache
  remove(key: string): void {
    this.cache.delete(key);
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
  }

  // Update cache configuration
  updateConfig(config: Partial<CacheConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  // Get cache size
  size(): number {
    return this.cache.size;
  }

  // Check if key exists in cache and is not expired
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (Date.now() - entry.timestamp > this.config.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  // Get all valid (not expired) keys
  keys(): string[] {
    const validKeys: string[] = [];
    for (const [key, entry] of this.cache.entries()) {
      if (Date.now() - entry.timestamp <= this.config.ttl) {
        validKeys.push(key);
      } else {
        this.cache.delete(key);
      }
    }
    return validKeys;
  }

  // Batch operations
  getMany<T>(keys: string[]): Map<string, T> {
    const result = new Map<string, T>();
    keys.forEach(key => {
      const value = this.get<T>(key);
      if (value !== null) {
        result.set(key, value);
      }
    });
    return result;
  }

  setMany<T>(entries: Map<string, T>): void {
    entries.forEach((value, key) => {
      this.set(key, value);
    });
  }

  // Document-specific caching methods
  cacheDocumentChanges(documentId: string, changes: DocumentChange[]): void {
    if (!documentId) return;
    const key = `doc:${documentId}:changes`;
    this.set(key, changes);
  }

  getDocumentChanges(documentId: string): DocumentChange[] | null {
    const key = `doc:${documentId}:changes`;
    return this.get(key);
  }

  // Cache invalidation methods
  invalidateDocument(documentId: string): void {
    const prefix = `doc:${documentId}`;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  // Cache maintenance
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.config.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

// Create a singleton instance
export const cacheService = new CacheService();

// Export the class for testing and custom instances
export default CacheService;
