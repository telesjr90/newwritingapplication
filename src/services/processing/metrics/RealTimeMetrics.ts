import { EventEmitter } from 'events';

export interface MetricsSnapshot {
  timestamp: number;
  memoryUsage: MemoryMetrics;
  performance: PerformanceMetrics;
  progress: ProgressMetrics;
}

export interface MemoryMetrics {
  heapUsed: number;
  heapTotal: number;
  external: number;
  rss: number;
}

export interface PerformanceMetrics {
  processingTime: number;
  throughput: number;
  latency: number;
  queueSize: number;
}

export interface ProgressMetrics {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  percentComplete: number;
}

export class RealTimeMetrics extends EventEmitter {
  private snapshots: MetricsSnapshot[] = [];
  private updateInterval: number = 1000; // 1 second
  private maxSnapshots: number = 3600; // 1 hour of history at 1s intervals
  private isCollecting: boolean = false;
  private intervalId?: NodeJS.Timeout;

  constructor() {
    super();
    this.bindEventHandlers();
  }

  private bindEventHandlers(): void {
    process.on('beforeExit', () => this.stopCollection());
    process.on('SIGINT', () => this.stopCollection());
    process.on('SIGTERM', () => this.stopCollection());
  }

  public startCollection(): void {
    if (this.isCollecting) {return;}

    this.isCollecting = true;
    this.intervalId = setInterval(() => {
      const snapshot = this.collectMetrics();
      this.addSnapshot(snapshot);
      this.emit('metrics-update', snapshot);
    }, this.updateInterval);
  }

  public stopCollection(): void {
    if (!this.isCollecting) {return;}

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.isCollecting = false;
    this.emit('collection-stopped');
  }

  private collectMetrics(): MetricsSnapshot {
    const memoryUsage = this.getMemoryMetrics();
    const performance = this.getPerformanceMetrics();
    const progress = this.getProgressMetrics();

    return {
      timestamp: Date.now(),
      memoryUsage,
      performance,
      progress,
    };
  }

  private getMemoryMetrics(): MemoryMetrics {
    const memory = process.memoryUsage();
    return {
      heapUsed: memory.heapUsed,
      heapTotal: memory.heapTotal,
      external: memory.external,
      rss: memory.rss,
    };
  }

  private getPerformanceMetrics(): PerformanceMetrics {
    // Calculate performance metrics based on recent snapshots
    const recentSnapshots = this.snapshots.slice(-10);
    const avgProcessingTime =
      this.calculateAverageProcessingTime(recentSnapshots);

    return {
      processingTime: avgProcessingTime,
      throughput: this.calculateThroughput(recentSnapshots),
      latency: this.calculateLatency(recentSnapshots),
      queueSize: this.getCurrentQueueSize(),
    };
  }

  private getProgressMetrics(): ProgressMetrics {
    return {
      totalTasks: this.getTotalTasks(),
      completedTasks: this.getCompletedTasks(),
      failedTasks: this.getFailedTasks(),
      percentComplete: this.calculatePercentComplete(),
    };
  }

  private addSnapshot(snapshot: MetricsSnapshot): void {
    this.snapshots.push(snapshot);
    if (this.snapshots.length > this.maxSnapshots) {
      this.snapshots.shift();
    }
  }

  private calculateAverageProcessingTime(snapshots: MetricsSnapshot[]): number {
    if (snapshots.length < 2) {return 0;}
    const times = snapshots.map(s => s.performance.processingTime);
    return times.reduce((a, b) => a + b, 0) / times.length;
  }

  private calculateThroughput(snapshots: MetricsSnapshot[]): number {
    if (snapshots.length < 2) {return 0;}
    const timeSpan =
      snapshots[snapshots.length - 1].timestamp - snapshots[0].timestamp;
    const tasksCompleted =
      snapshots[snapshots.length - 1].progress.completedTasks -
      snapshots[0].progress.completedTasks;
    return (tasksCompleted / timeSpan) * 1000; // tasks per second
  }

  private calculateLatency(snapshots: MetricsSnapshot[]): number {
    if (snapshots.length < 2) {return 0;}
    const latencies = snapshots.map(s => s.performance.latency);
    return latencies.reduce((a, b) => a + b, 0) / latencies.length;
  }

  private getCurrentQueueSize(): number {
    // This should be implemented to get the actual queue size from the task queue
    return 0;
  }

  private getTotalTasks(): number {
    // This should be implemented to get the actual total tasks count
    return 0;
  }

  private getCompletedTasks(): number {
    // This should be implemented to get the actual completed tasks count
    return 0;
  }

  private getFailedTasks(): number {
    // This should be implemented to get the actual failed tasks count
    return 0;
  }

  private calculatePercentComplete(): number {
    const total = this.getTotalTasks();
    const completed = this.getCompletedTasks();
    return total === 0 ? 0 : (completed / total) * 100;
  }

  public getMetricsHistory(duration: number = 3600000): MetricsSnapshot[] {
    const cutoff = Date.now() - duration;
    return this.snapshots.filter(snapshot => snapshot.timestamp >= cutoff);
  }

  public getLatestMetrics(): MetricsSnapshot | null {
    return this.snapshots[this.snapshots.length - 1] || null;
  }

  public setUpdateInterval(interval: number): void {
    if (interval < 100)
      {throw new Error('Update interval cannot be less than 100ms');}
    this.updateInterval = interval;
    if (this.isCollecting) {
      this.stopCollection();
      this.startCollection();
    }
  }

  public setMaxSnapshots(count: number): void {
    if (count < 1) {throw new Error('Max snapshots must be at least 1');}
    this.maxSnapshots = count;
    while (this.snapshots.length > this.maxSnapshots) {
      this.snapshots.shift();
    }
  }
}
