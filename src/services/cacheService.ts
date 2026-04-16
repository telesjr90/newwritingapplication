import { createLogger } from '@/utils/logger';
import { AnalysisType, AnalysisResult } from '@/types/analysis';
import { getDatabase } from '@/db/connection';
import { createHash } from 'crypto';

const logger = createLogger('services:cache');

interface CacheEntry {
  id: number;
  hash: string;
  type: AnalysisType;
  data: string;
  timestamp: number;
}

export class CacheService {
  private static instance: CacheService;
  private cacheTimeout: number = 24 * 60 * 60 * 1000; // 24 hours

  private constructor() {
    this.initializeCache().catch(error => {
      logger.error('Cache initialization failed:', error);
    });
  }

  public static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  private async initializeCache(): Promise<void> {
    const db = getDatabase();
    await db.exec(`
      CREATE TABLE IF NOT EXISTS analysis_cache (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hash TEXT NOT NULL,
        type TEXT NOT NULL,
        data TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        UNIQUE(hash, type)
      );
      CREATE INDEX IF NOT EXISTS idx_cache_hash_type ON analysis_cache(hash, type);
      CREATE INDEX IF NOT EXISTS idx_cache_timestamp ON analysis_cache(timestamp);
    `);
  }

  private generateHash(text: string, type: AnalysisType): string {
    return createHash('sha256')
      .update(`${text}:${type}`)
      .digest('hex');
  }

  public async get(text: string, type: AnalysisType): Promise<AnalysisResult | null> {
    try {
      const hash = this.generateHash(text, type);
      const db = getDatabase();

      const entry = await db.get<CacheEntry>(
        'SELECT * FROM analysis_cache WHERE hash = ? AND type = ?',
        [hash, type]
      );

      if (!entry) {return null;}

      // Check if cache entry has expired
      if (Date.now() - entry.timestamp > this.cacheTimeout) {
        await this.delete(hash, type);
        return null;
      }

      logger.info(`Cache hit for type: ${type}`);
      return {
        type,
        data: JSON.parse(entry.data),
      };
    } catch (error) {
      logger.error('Cache retrieval failed:', error);
      return null;
    }
  }

  public async set(text: string, result: AnalysisResult): Promise<void> {
    try {
      const hash = this.generateHash(text, result.type);
      const db = getDatabase();

      await db.run(
        `INSERT OR REPLACE INTO analysis_cache (hash, type, data, timestamp)
         VALUES (?, ?, ?, ?)`,
        [hash, result.type, JSON.stringify(result.data), Date.now()]
      );

      logger.info(`Cached result for type: ${result.type}`);
    } catch (error) {
      logger.error('Cache storage failed:', error);
    }
  }

  public async delete(hash: string, type: AnalysisType): Promise<void> {
    try {
      const db = getDatabase();
      await db.run(
        'DELETE FROM analysis_cache WHERE hash = ? AND type = ?',
        [hash, type]
      );
      logger.info(`Deleted cache entry for type: ${type}`);
    } catch (error) {
      logger.error('Cache deletion failed:', error);
    }
  }

  public async clear(): Promise<void> {
    try {
      const db = getDatabase();
      await db.run('DELETE FROM analysis_cache');
      logger.info('Cache cleared');
    } catch (error) {
      logger.error('Cache clearing failed:', error);
    }
  }

  public async cleanup(): Promise<void> {
    try {
      const db = getDatabase();
      const expiryTime = Date.now() - this.cacheTimeout;
      
      await db.run(
        'DELETE FROM analysis_cache WHERE timestamp < ?',
        [expiryTime]
      );
      
      logger.info('Cache cleanup completed');
    } catch (error) {
      logger.error('Cache cleanup failed:', error);
    }
  }

  public async getCacheStats(): Promise<{
    totalEntries: number;
    sizeBytes: number;
    oldestEntry: number;
    typeCounts: Record<AnalysisType, number>;
  }> {
    try {
      const db = getDatabase();
      
      const totalEntries = await db.get<{ count: number }>(
        'SELECT COUNT(*) as count FROM analysis_cache'
      );
      
      const sizeBytes = await db.get<{ size: number }>(
        'SELECT SUM(LENGTH(data)) as size FROM analysis_cache'
      );
      
      const oldestEntry = await db.get<{ timestamp: number }>(
        'SELECT MIN(timestamp) as timestamp FROM analysis_cache'
      );
      
      const typeCounts = await db.all<{ type: AnalysisType; count: number }>(
        'SELECT type, COUNT(*) as count FROM analysis_cache GROUP BY type'
      );

      const typeCountMap = typeCounts.reduce((acc, { type, count }) => {
        acc[type] = count;
        return acc;
      }, {} as Record<AnalysisType, number>);

      return {
        totalEntries: totalEntries?.count || 0,
        sizeBytes: sizeBytes?.size || 0,
        oldestEntry: oldestEntry?.timestamp || 0,
        typeCounts: typeCountMap,
      };
    } catch (error) {
      logger.error('Cache stats retrieval failed:', error);
      throw error;
    }
  }
}

export const cacheService = CacheService.getInstance(); 