import { AnalysisResult, AnalysisType } from '@/utils/types/analysis';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  version: number;
}

interface CacheConfig {
  maxAge: number;
  version: number;
}

export class AnalysisCache {
  private cache: Map<string, CacheEntry<any>>;
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.cache = new Map();
    this.config = {
      maxAge: config.maxAge || 5 * 60 * 1000, // 5 minutes default
      version: config.version || 1,
    };
  }

  private generateKey(type: AnalysisType, documentId: string, segment?: string): string {
    return `${type}:${documentId}${segment ? `:${segment}` : ''}`;
  }

  set<T extends AnalysisResult>(
    type: AnalysisType,
    documentId: string,
    data: T,
    segment?: string
  ): void {
    const key = this.generateKey(type, documentId, segment);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      version: this.config.version,
    });
  }

  get<T extends AnalysisResult>(
    type: AnalysisType,
    documentId: string,
    segment?: string
  ): T | null {
    const key = this.generateKey(type, documentId, segment);
    const entry = this.cache.get(key);

    if (!entry) {return null;}

    // Version check
    if (entry.version !== this.config.version) {
      this.cache.delete(key);
      return null;
    }

    // Age check
    if (Date.now() - entry.timestamp > this.config.maxAge) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  invalidate(type?: AnalysisType, documentId?: string, segment?: string): void {
    if (!type && !documentId) {
      this.cache.clear();
      return;
    }

    const prefix = this.generateKey(
      type || '',
      documentId || '',
      segment || ''
    );

    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  getStatus(type: AnalysisType, documentId: string, segment?: string): {
    isCached: boolean;
    age: number | null;
  } {
    const entry = this.cache.get(this.generateKey(type, documentId, segment));
    if (!entry) {return { isCached: false, age: null };}

    return {
      isCached: true,
      age: Date.now() - entry.timestamp,
    };
  }
}

export const analysisCache = new AnalysisCache();
