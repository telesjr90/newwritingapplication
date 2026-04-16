import { ProcessingTask, TaskStatus } from '@/services/processing/metrics/core/ProcessingQueue';
import { WorkerPool } from '@/services/processing/metrics/core/WorkerPool';

export interface ProgressStats {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  activeWorkers: number;
  averageProcessingTime: number;
  estimatedTimeRemaining: number;
  memoryUsage: MemoryStats;
  taskDistribution: TaskDistribution;
}

export interface MemoryStats {
  total: number;
  used: number;
  peak: number;
  gcCount: number;
}

export interface TaskDistribution {
  [workerId: string]: {
    activeTask?: ProcessingTask;
    completedTasks: number;
    failedTasks: number;
    averageProcessingTime: number;
  };
}

export class ProgressTracker {
  private taskHistory: Map<string, TaskProgress>;
  private workerStats: Map<string, WorkerStats>;
  private startTime: number;
  private updateCallbacks: Set<(stats: ProgressStats) => void>;

  constructor(private workerPool: WorkerPool) {
    this.taskHistory = new Map();
    this.workerStats = new Map();
    this.startTime = Date.now();
    this.updateCallbacks = new Set();
    this.initializeWorkerStats();
  }

  private initializeWorkerStats(): void {
    const workers = this.workerPool.getWorkerStats();
    workers.forEach((stats, workerId) => {
      this.workerStats.set(workerId, {
        completedTasks: 0,
        failedTasks: 0,
        totalProcessingTime: 0,
        lastTaskStartTime: 0,
      });
    });
  }

  public trackTask(task: ProcessingTask): void {
    const taskProgress: TaskProgress = {
      task,
      startTime: Date.now(),
      endTime: null,
      workerId: null,
      retryCount: 0,
      error: null,
    };
    this.taskHistory.set(task.id, taskProgress);
    this.emitUpdate();
  }

  public updateTaskProgress(
    taskId: string,
    status: TaskStatus,
    workerId?: string,
    error?: Error
  ): void {
    const taskProgress = this.taskHistory.get(taskId);
    if (!taskProgress) {return;}

    taskProgress.task.status = status;
    if (workerId) {taskProgress.workerId = workerId;}
    if (error) {taskProgress.error = error;}

    if (status === TaskStatus.COMPLETED || status === TaskStatus.FAILED) {
      taskProgress.endTime = Date.now();
      this.updateWorkerStats(taskProgress);
    }

    this.emitUpdate();
  }

  public getProgressStats(): ProgressStats {
    const stats = this.calculateStats();
    const memoryStats = this.getMemoryStats();
    const taskDistribution = this.getTaskDistribution();

    return {
      ...stats,
      memoryUsage: memoryStats,
      taskDistribution,
    };
  }

  private calculateStats(): Omit<
    ProgressStats,
    'memoryUsage' | 'taskDistribution'
  > {
    const completed = Array.from(this.taskHistory.values()).filter(
      p => p.task.status === TaskStatus.COMPLETED
    );
    const failed = Array.from(this.taskHistory.values()).filter(
      p => p.task.status === TaskStatus.FAILED
    );
    const active = Array.from(this.workerStats.values()).filter(
      s => s.lastTaskStartTime > 0
    );

    const avgTime =
      completed.reduce((sum, p) => sum + (p.endTime! - p.startTime), 0) /
      Math.max(1, completed.length);

    const remainingTasks = Array.from(this.taskHistory.values()).filter(
      p =>
        p.task.status === TaskStatus.QUEUED ||
        p.task.status === TaskStatus.PROCESSING
    );

    return {
      totalTasks: this.taskHistory.size,
      completedTasks: completed.length,
      failedTasks: failed.length,
      activeWorkers: active.length,
      averageProcessingTime: avgTime,
      estimatedTimeRemaining:
        (avgTime * remainingTasks.length) / Math.max(1, active.length),
    };
  }

  private getMemoryStats(): MemoryStats {
    // Note: These values would come from actual process memory stats in a Node.js environment
    return {
      total: 0,
      used: 0,
      peak: 0,
      gcCount: 0,
    };
  }

  private getTaskDistribution(): TaskDistribution {
    const distribution: TaskDistribution = {};

    this.workerStats.forEach((stats, workerId) => {
      const activeTask = Array.from(this.taskHistory.values()).find(
        p => p.workerId === workerId && p.task.status === TaskStatus.PROCESSING
      );

      distribution[workerId] = {
        activeTask: activeTask?.task,
        completedTasks: stats.completedTasks,
        failedTasks: stats.failedTasks,
        averageProcessingTime:
          stats.completedTasks > 0
            ? stats.totalProcessingTime / stats.completedTasks
            : 0,
      };
    });

    return distribution;
  }

  private updateWorkerStats(taskProgress: TaskProgress): void {
    if (!taskProgress.workerId) {return;}

    const stats = this.workerStats.get(taskProgress.workerId);
    if (!stats) {return;}

    const processingTime = taskProgress.endTime! - taskProgress.startTime;

    if (taskProgress.task.status === TaskStatus.COMPLETED) {
      stats.completedTasks++;
      stats.totalProcessingTime += processingTime;
    } else if (taskProgress.task.status === TaskStatus.FAILED) {
      stats.failedTasks++;
    }

    stats.lastTaskStartTime = 0;
    this.workerStats.set(taskProgress.workerId, stats);
  }

  public onProgressUpdate(
    callback: (stats: ProgressStats) => void
  ): () => void {
    this.updateCallbacks.add(callback);
    return () => this.updateCallbacks.delete(callback);
  }

  private emitUpdate(): void {
    const stats = this.getProgressStats();
    this.updateCallbacks.forEach(callback => callback(stats));
  }
}

interface TaskProgress {
  task: ProcessingTask;
  startTime: number;
  endTime: number | null;
  workerId: string | null;
  retryCount: number;
  error: Error | null;
}

interface WorkerStats {
  completedTasks: number;
  failedTasks: number;
  totalProcessingTime: number;
  lastTaskStartTime: number;
}
