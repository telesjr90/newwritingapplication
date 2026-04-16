import { TaskStatus } from '@/features/progress/services/types/common';
import { Progress, ProgressStats, Task } from '@/features/progress/services/types';

export class ProgressTracker {
  private tasks: Map<string, Task>;
  private progressHistory: Progress[];

  constructor() {
    this.tasks = new Map();
    this.progressHistory = [];
  }

  public getStatistics(): {
    total: number;
    byStatus: Record<TaskStatus, number>;
    averageProgress: number;
    overdue: number;
  } {
    const stats = {
      total: this.tasks.size,
      byStatus: Object.values(TaskStatus).reduce(
        (acc, status) => ({ ...acc, [status]: 0 }),
        {} as Record<TaskStatus, number>
      ),
      averageProgress: 0,
      overdue: 0,
    };

    let totalProgress = 0;
    const now = new Date();

    this.tasks.forEach(task => {
      stats.byStatus[task.status]++;
      totalProgress += task.progress;

      if (task.status !== TaskStatus.COMPLETED && task.targetDate < now) {
        stats.overdue++;
      }
    });

    stats.averageProgress =
      this.tasks.size > 0 ? totalProgress / this.tasks.size : 0;

    return stats;
  }

  public trackProgress(
    taskId: string,
    progress: number,
    status: TaskStatus
  ): void {
    const progressEntry: Progress = {
      timestamp: new Date(),
      taskId,
      progress,
      status,
    };
    this.progressHistory.push(progressEntry);
  }

  public getTaskProgress(taskId: string): Progress[] {
    return this.progressHistory.filter(p => p.taskId === taskId);
  }

  public getProgressStats(): ProgressStats {
    const stats: ProgressStats = {
      totalTasks: this.tasks.size,
      completedTasks: 0,
      failedTasks: 0,
      activeWorkers: 0,
      averageProcessingTime: 0,
      estimatedTimeRemaining: 0,
      memoryUsage: this.getMemoryStats(),
      taskDistribution: this.getTaskDistribution(),
    };

    let totalProcessingTime = 0;
    let processingTasks = 0;

    this.tasks.forEach(task => {
      if (task.status === TaskStatus.COMPLETED) {
        stats.completedTasks++;
      } else if (task.status === TaskStatus.FAILED) {
        stats.failedTasks++;
      } else if (task.status === TaskStatus.PROCESSING) {
        stats.activeWorkers++;
      }

      const taskProgress = this.getTaskProgress(task.id);
      if (taskProgress.length > 1) {
        const processingTime =
          taskProgress[taskProgress.length - 1].timestamp.getTime() -
          taskProgress[0].timestamp.getTime();
        totalProcessingTime += processingTime;
        processingTasks++;
      }
    });

    stats.averageProcessingTime =
      processingTasks > 0 ? totalProcessingTime / processingTasks : 0;

    const remainingTasks =
      this.tasks.size - stats.completedTasks - stats.failedTasks;
    stats.estimatedTimeRemaining =
      remainingTasks * (stats.averageProcessingTime / stats.activeWorkers || 0);

    return stats;
  }

  private getMemoryStats(): any {
    // This is a placeholder. In a real implementation, you would get actual memory usage
    return {
      heapUsed: process.memoryUsage().heapUsed,
      heapTotal: process.memoryUsage().heapTotal,
      external: process.memoryUsage().external,
    };
  }

  private getTaskDistribution(): any {
    const distribution: Record<TaskStatus, number> = Object.values(
      TaskStatus
    ).reduce(
      (acc, status) => ({ ...acc, [status]: 0 }),
      {} as Record<TaskStatus, number>
    );

    this.tasks.forEach(task => {
      distribution[task.status]++;
    });

    return distribution;
  }
}
