import { BeliefNode, BeliefRelation } from '@/utils/cache/types/belief';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheConfig {
  defaultTTL: number;
  maxSize: number;
  cleanupInterval: number;
}

export class BeliefSystemCache {
  private beliefs: Map<string, CacheEntry<BeliefNode>>;
  private relations: Map<string, CacheEntry<BeliefRelation>>;
  private patterns: Map<string, CacheEntry<any>>;
  private readonly config: CacheConfig;
  private cleanupTimer: NodeJS.Timer;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      defaultTTL: 5 * 60 * 1000, // 5 minutes
      maxSize: 1000,
      cleanupInterval: 60 * 1000, // 1 minute
      ...config
    };

    this.beliefs = new Map();
    this.relations = new Map();
    this.patterns = new Map();

    this.startCleanupTimer();
  }

  setBelief(id: string, belief: BeliefNode, ttl?: number): void {
    this.enforceMaxSize(this.beliefs);
    const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
    this.beliefs.set(id, {
      data: belief,
      timestamp: Date.now(),
      expiresAt
    });
  }

  getBelief(id: string): BeliefNode | null {
    const entry = this.beliefs.get(id);
    if (!entry || this.isExpired(entry)) {
      this.beliefs.delete(id);
      return null;
    }
    return entry.data;
  }

  setRelation(id: string, relation: BeliefRelation, ttl?: number): void {
    this.enforceMaxSize(this.relations);
    const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
    this.relations.set(id, {
      data: relation,
      timestamp: Date.now(),
      expiresAt
    });
  }

  getRelation(id: string): BeliefRelation | null {
    const entry = this.relations.get(id);
    if (!entry || this.isExpired(entry)) {
      this.relations.delete(id);
      return null;
    }
    return entry.data;
  }

  setPattern(key: string, pattern: any, ttl?: number): void {
    this.enforceMaxSize(this.patterns);
    const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
    this.patterns.set(key, {
      data: pattern,
      timestamp: Date.now(),
      expiresAt
    });
  }

  getPattern(key: string): any | null {
    const entry = this.patterns.get(key);
    if (!entry || this.isExpired(entry)) {
      this.patterns.delete(key);
      return null;
    }
    return entry.data;
  }

  clear(): void {
    this.beliefs.clear();
    this.relations.clear();
    this.patterns.clear();
  }

  dispose(): void {
    clearInterval(this.cleanupTimer);
    this.clear();
  }

  private isExpired(entry: CacheEntry<any>): boolean {
    return Date.now() > entry.expiresAt;
  }

  private enforceMaxSize(cache: Map<string, CacheEntry<any>>): void {
    if (cache.size >= this.config.maxSize) {
      const entriesToDelete = Array.from(cache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp)
        .slice(0, Math.floor(this.config.maxSize * 0.2)); // Remove oldest 20%

      entriesToDelete.forEach(([key]) => cache.delete(key));
    }
  }

  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  private cleanup(): void {
    const now = Date.now();
    
    // Cleanup beliefs
    for (const [id, entry] of this.beliefs) {
      if (now > entry.expiresAt) {
        this.beliefs.delete(id);
      }
    }

    // Cleanup relations
    for (const [id, entry] of this.relations) {
      if (now > entry.expiresAt) {
        this.relations.delete(id);
      }
    }

    // Cleanup patterns
    for (const [key, entry] of this.patterns) {
      if (now > entry.expiresAt) {
        this.patterns.delete(key);
      }
    }
  }
} 
