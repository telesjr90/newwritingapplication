import { ProcessedText, ProcessingMetadata } from '@/services/processing/cache/types/Processing';

export enum CachePriority {
  HIGH = 'high', // Character and theme data
  MEDIUM = 'medium', // Metrics and statistics
  LOW = 'low', // Visualization data
}

export interface CacheEntry {
  key: string;
  data: ProcessedText;
  priority: CachePriority;
  lastAccessed: number;
  accessCount: number;
  size: number;
  metadata: CacheMetadata;
}

interface CacheMetadata extends ProcessingMetadata {
  createdAt: number;
  expiresAt: number;
  version: string;
}

export interface CacheStats {
  totalEntries: number;
  memoryUsage: number;
  hitRate: number;
  missRate: number;
  evictionCount: number;
}

export class AnalysisCache {
  private memoryCache: Map<string, CacheEntry>;
  private diskCache: Map<string, CacheEntry>;
  private readonly maxMemorySize: number;
  private readonly maxDiskSize: number;
  private stats: CacheStats;

  constructor(maxMemoryMB: number = 512, maxDiskMB: number = 1024) {
    this.memoryCache = new Map();
    this.diskCache = new Map();
    this.maxMemorySize = maxMemoryMB * 1024 * 1024; // Convert to bytes
    this.maxDiskSize = maxDiskMB * 1024 * 1024;
    this.stats = this.initializeStats();
  }

  private initializeStats(): CacheStats {
    return {
      totalEntries: 0,
      memoryUsage: 0,
      hitRate: 0,
      missRate: 0,
      evictionCount: 0,
    };
  }

  public async set(
    key: string,
    data: ProcessedText,
    priority: CachePriority
  ): Promise<void> {
    const entry: CacheEntry = {
      key,
      data,
      priority,
      lastAccessed: Date.now(),
      accessCount: 0,
      size: this.calculateSize(data),
      metadata: {
        processingTime: data.metadata.processingTime,
        confidence: data.metadata.confidence,
        chunkCount: data.metadata.chunkCount,
        createdAt: Date.now(),
        expiresAt: this.calculateExpiration(priority),
        version: '1.0',
      },
    };

    await this.addToCache(entry);
  }

  public async get(key: string): Promise<ProcessedText | null> {
    // Try memory cache first
    const memoryEntry = this.memoryCache.get(key);
    if (memoryEntry) {
      this.updateStats(true);
      this.updateEntryAccess(memoryEntry);
      return memoryEntry.data;
    }

    // Try disk cache
    const diskEntry = this.diskCache.get(key);
    if (diskEntry) {
      this.updateStats(true);
      // Promote to memory if possible
      await this.promoteToMemory(diskEntry);
      return diskEntry.data;
    }

    this.updateStats(false);
    return null;
  }

  private async addToCache(entry: CacheEntry): Promise<void> {
    if (entry.priority === CachePriority.HIGH) {
      await this.addToMemoryCache(entry);
    } else {
      await this.addToDiskCache(entry);
    }
  }

  private async addToMemoryCache(entry: CacheEntry): Promise<void> {
    while (this.getCurrentMemoryUsage() + entry.size > this.maxMemorySize) {
      await this.evictFromMemory();
    }

    this.memoryCache.set(entry.key, entry);
    this.stats.totalEntries++;
  }

  private async addToDiskCache(entry: CacheEntry): Promise<void> {
    while (this.getCurrentDiskUsage() + entry.size > this.maxDiskSize) {
      await this.evictFromDisk();
    }

    this.diskCache.set(entry.key, entry);
    this.stats.totalEntries++;
  }

  private async evictFromMemory(): Promise<void> {
    const entryToEvict = this.selectEntryForEviction(this.memoryCache);
    if (!entryToEvict) {return;}

    this.memoryCache.delete(entryToEvict.key);
    if (entryToEvict.priority !== CachePriority.LOW) {
      await this.addToDiskCache(entryToEvict);
    }
    this.stats.evictionCount++;
  }

  private async evictFromDisk(): Promise<void> {
    const entryToEvict = this.selectEntryForEviction(this.diskCache);
    if (!entryToEvict) {return;}

    this.diskCache.delete(entryToEvict.key);
    this.stats.evictionCount++;
  }

  private selectEntryForEviction(
    cache: Map<string, CacheEntry>
  ): CacheEntry | null {
    let selectedEntry: CacheEntry | null = null;
    let lowestScore = Infinity;

    for (const entry of cache.values()) {
      const score = this.calculateEvictionScore(entry);
      if (score < lowestScore) {
        lowestScore = score;
        selectedEntry = entry;
      }
    }

    return selectedEntry;
  }

  private calculateEvictionScore(entry: CacheEntry): number {
    const age = Date.now() - entry.lastAccessed;
    const priorityWeight = this.getPriorityWeight(entry.priority);
    return (entry.accessCount * priorityWeight) / age;
  }

  private getPriorityWeight(priority: CachePriority): number {
    switch (priority) {
      case CachePriority.HIGH:
        return 3;
      case CachePriority.MEDIUM:
        return 2;
      case CachePriority.LOW:
        return 1;
    }
  }

  private async promoteToMemory(entry: CacheEntry): Promise<void> {
    if (this.getCurrentMemoryUsage() + entry.size <= this.maxMemorySize) {
      this.diskCache.delete(entry.key);
      await this.addToMemoryCache(entry);
    }
  }

  private updateEntryAccess(entry: CacheEntry): void {
    entry.lastAccessed = Date.now();
    entry.accessCount++;
  }

  private updateStats(hit: boolean): void {
    const totalRequests = this.stats.hitRate + this.stats.missRate + 1;
    if (hit) {
      this.stats.hitRate =
        (this.stats.hitRate * totalRequests + 1) / (totalRequests + 1);
      this.stats.missRate =
        (this.stats.missRate * totalRequests) / (totalRequests + 1);
    } else {
      this.stats.hitRate =
        (this.stats.hitRate * totalRequests) / (totalRequests + 1);
      this.stats.missRate =
        (this.stats.missRate * totalRequests + 1) / (totalRequests + 1);
    }
  }

  private calculateSize(data: ProcessedText): number {
    // Rough estimation of object size in bytes
    return JSON.stringify(data).length * 2;
  }

  private calculateExpiration(priority: CachePriority): number {
    const now = Date.now();
    switch (priority) {
      case CachePriority.HIGH:
        return now + 7 * 24 * 60 * 60 * 1000; // 7 days
      case CachePriority.MEDIUM:
        return now + 3 * 24 * 60 * 60 * 1000; // 3 days
      case CachePriority.LOW:
        return now + 24 * 60 * 60 * 1000; // 1 day
    }
  }

  private getCurrentMemoryUsage(): number {
    return Array.from(this.memoryCache.values()).reduce(
      (total, entry) => total + entry.size,
      0
    );
  }

  private getCurrentDiskUsage(): number {
    return Array.from(this.diskCache.values()).reduce(
      (total, entry) => total + entry.size,
      0
    );
  }

  public async clear(): Promise<void> {
    this.memoryCache.clear();
    this.diskCache.clear();
    this.stats = this.initializeStats();
  }

  public async invalidate(key: string): Promise<void> {
    this.memoryCache.delete(key);
    this.diskCache.delete(key);
  }

  public getStats(): CacheStats {
    return { ...this.stats };
  }
}
