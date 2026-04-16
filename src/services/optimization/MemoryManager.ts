import { CacheManager } from '@/services/optimization/processing/cache/AnalysisCache';

export interface MemoryStats {
  heapUsed: number;
  heapTotal: number;
  externalMemory: number;
  cacheSize: number;
  timestamp: number;
}

export interface MemoryThresholds {
  warning: number; // Threshold for warning level (bytes)
  critical: number; // Threshold for critical level (bytes)
  maxCache: number; // Maximum cache size (bytes)
}

export interface GCSchedulerConfig {
  minInterval: number; // Minimum time between GC runs (ms)
  heapThreshold: number; // Heap usage threshold to trigger GC (bytes)
  maxRetries: number; // Maximum number of GC retries
}

export interface MemoryOptimizer {
  trackUsage(): Promise<MemoryStats>;
  optimizeMemory(): Promise<void>;
  handleLowMemory(): Promise<void>;
  registerWarningCallback(callback: (stats: MemoryStats) => void): void;
  unregisterWarningCallback(callback: (stats: MemoryStats) => void): void;
}

class GCScheduler {
  private lastGCTime: number = 0;
  private gcRetries: number = 0;
  private readonly config: GCSchedulerConfig;

  constructor(config: GCSchedulerConfig) {
    this.config = config;
  }

  async runGC(): Promise<boolean> {
    const now = Date.now();
    if (now - this.lastGCTime < this.config.minInterval) {
      return false;
    }

    if (this.gcRetries >= this.config.maxRetries) {
      throw new Error('Maximum GC retries exceeded');
    }

    try {
      if (global.gc) {
        global.gc();
        this.lastGCTime = now;
        this.gcRetries = 0;
        return true;
      }
    } catch (error) {
      this.gcRetries++;
      console.warn('GC not exposed. Run with --expose-gc flag');
      return false;
    }

    return false;
  }

  resetRetries(): void {
    this.gcRetries = 0;
  }
}

export class AdvancedMemoryManager implements MemoryOptimizer {
  private readonly memoryThresholds: MemoryThresholds;
  private readonly gcScheduler: GCScheduler;
  private readonly cacheManager: CacheManager;
  private readonly warningCallbacks: Set<(stats: MemoryStats) => void>;
  private memoryHistory: MemoryStats[] = [];
  private readonly historyLimit = 100;

  constructor(
    memoryThresholds: MemoryThresholds,
    gcConfig: GCSchedulerConfig,
    cacheManager: CacheManager
  ) {
    this.memoryThresholds = memoryThresholds;
    this.gcScheduler = new GCScheduler(gcConfig);
    this.cacheManager = cacheManager;
    this.warningCallbacks = new Set();
  }

  async trackUsage(): Promise<MemoryStats> {
    const memoryUsage = process.memoryUsage();
    const cacheSize = await this.cacheManager.getSize();

    const stats: MemoryStats = {
      heapUsed: memoryUsage.heapUsed,
      heapTotal: memoryUsage.heapTotal,
      externalMemory: memoryUsage.external,
      cacheSize,
      timestamp: Date.now(),
    };

    this.updateMemoryHistory(stats);
    await this.checkThresholds(stats);

    return stats;
  }

  private updateMemoryHistory(stats: MemoryStats): void {
    this.memoryHistory.push(stats);
    if (this.memoryHistory.length > this.historyLimit) {
      this.memoryHistory.shift();
    }
  }

  private async checkThresholds(stats: MemoryStats): Promise<void> {
    if (stats.heapUsed > this.memoryThresholds.critical) {
      await this.handleLowMemory();
    } else if (stats.heapUsed > this.memoryThresholds.warning) {
      this.notifyWarningCallbacks(stats);
    }

    if (stats.cacheSize > this.memoryThresholds.maxCache) {
      await this.cacheManager.trim(this.memoryThresholds.maxCache * 0.8);
    }
  }

  async optimizeMemory(): Promise<void> {
    const stats = await this.trackUsage();

    if (stats.heapUsed > this.memoryThresholds.warning) {
      await this.performMemoryOptimization(stats);
    }
  }

  async handleLowMemory(): Promise<void> {
    // Aggressive memory optimization
    await this.cacheManager.clear();
    await this.gcScheduler.runGC();

    // Release any other resources
    await this.releaseUnusedResources();

    // Track usage after optimization
    const stats = await this.trackUsage();

    // If still critical, throw error
    if (stats.heapUsed > this.memoryThresholds.critical) {
      throw new Error('Critical memory usage persists after optimization');
    }
  }

  private async performMemoryOptimization(stats: MemoryStats): Promise<void> {
    // Step 1: Trim cache if it's too large
    if (stats.cacheSize > this.memoryThresholds.maxCache * 0.8) {
      await this.cacheManager.trim(this.memoryThresholds.maxCache * 0.6);
    }

    // Step 2: Run garbage collection if enough time has passed
    await this.gcScheduler.runGC();

    // Step 3: Release unused resources
    await this.releaseUnusedResources();

    // Step 4: Analyze memory trends
    this.analyzeMemoryTrends();
  }

  private async releaseUnusedResources(): Promise<void> {
    // Implementation depends on specific resources being managed
    // This is a placeholder for resource cleanup logic
  }

  private analyzeMemoryTrends(): void {
    if (this.memoryHistory.length < 2) {return;}

    const recentStats = this.memoryHistory.slice(-10);
    const trend = this.calculateMemoryTrend(recentStats);

    if (trend > 0.1) {
      // Memory usage is increasing by more than 10%
      console.warn('Memory usage is trending upward');
    }
  }

  private calculateMemoryTrend(stats: MemoryStats[]): number {
    if (stats.length < 2) {return 0;}

    const first = stats[0].heapUsed;
    const last = stats[stats.length - 1].heapUsed;
    return (last - first) / first;
  }

  registerWarningCallback(callback: (stats: MemoryStats) => void): void {
    this.warningCallbacks.add(callback);
  }

  unregisterWarningCallback(callback: (stats: MemoryStats) => void): void {
    this.warningCallbacks.delete(callback);
  }

  private notifyWarningCallbacks(stats: MemoryStats): void {
    this.warningCallbacks.forEach(callback => callback(stats));
  }

  getMemoryHistory(): MemoryStats[] {
    return [...this.memoryHistory];
  }
}
