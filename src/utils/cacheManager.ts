import { createLogger } from '@/utils/logger';
import { cacheService } from '@/services/cacheService';

const logger = createLogger('utils:cacheManager');

export class CacheManager {
  private static instance: CacheManager;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private readonly cleanupIntervalMs = 60 * 60 * 1000; // 1 hour
  private readonly maxCacheSizeBytes = 100 * 1024 * 1024; // 100 MB

  private constructor() {
    this.startCleanupInterval();
  }

  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  private startCleanupInterval(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    this.cleanupInterval = setInterval(
      () => this.performMaintenance(),
      this.cleanupIntervalMs
    );

    logger.info('Cache maintenance scheduler started');
  }

  public stopCleanupInterval(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      logger.info('Cache maintenance scheduler stopped');
    }
  }

  public async performMaintenance(): Promise<void> {
    try {
      logger.info('Starting cache maintenance');

      // Clean up expired entries
      await cacheService.cleanup();

      // Check cache size and trim if necessary
      await this.trimCacheIfNeeded();

      logger.info('Cache maintenance completed');
    } catch (error) {
      logger.error('Cache maintenance failed:', error);
    }
  }

  private async trimCacheIfNeeded(): Promise<void> {
    try {
      const stats = await cacheService.getCacheStats();

      if (stats.sizeBytes > this.maxCacheSizeBytes) {
        logger.info('Cache size exceeds limit, trimming oldest entries');

        const db = (cacheService as any).getDatabase();
        const excessBytes = stats.sizeBytes - this.maxCacheSizeBytes;
        
        // Delete oldest entries until we're under the size limit
        await db.run(`
          DELETE FROM analysis_cache 
          WHERE id IN (
            SELECT id FROM analysis_cache 
            ORDER BY timestamp ASC 
            LIMIT (
              SELECT COUNT(*) * ? / (SELECT SUM(LENGTH(data)) FROM analysis_cache)
              FROM analysis_cache
            )
          )
        `, [excessBytes]);

        logger.info('Cache trimming completed');
      }
    } catch (error) {
      logger.error('Cache trimming failed:', error);
    }
  }

  public async getMaintenanceStats(): Promise<{
    lastCleanup: number;
    nextCleanup: number;
    isRunning: boolean;
  }> {
    return {
      lastCleanup: Date.now() - this.cleanupIntervalMs,
      nextCleanup: Date.now() + (this.cleanupInterval ? this.cleanupIntervalMs : 0),
      isRunning: this.cleanupInterval !== null,
    };
  }
}

export const cacheManager = CacheManager.getInstance(); 