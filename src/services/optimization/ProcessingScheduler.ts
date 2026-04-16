import { EventEmitter } from 'events';

export interface AnalysisTask {
  id: string;
  type: 'theme' | 'character' | 'plot' | 'style';
  priority: number;
  content: string;
  metadata?: Record<string, any>;
  dependencies?: string[];
  estimatedComplexity: number;
}

export interface TaskProgress {
  taskId: string;
  progress: number;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  error?: Error;
}

export interface WorkerInfo {
  id: string;
  status: 'idle' | 'busy';
  currentTask?: string;
  performance: {
    averageProcessingTime: number;
    successRate: number;
    taskCount: number;
  };
}

export interface QueueStats {
  totalTasks: number;
  activeTasks: number;
  waitingTasks: number;
  averageWaitTime: number;
  workerUtilization: number;
}

export class ProcessingScheduler extends EventEmitter {
  private taskQueue: Map<string, AnalysisTask>;
  private taskProgress: Map<string, TaskProgress>;
  private workers: Map<string, WorkerInfo>;
  private priorityQueue: string[];
  private processingTasks: Set<string>;
  private taskHistory: Map<string, { startTime: number; endTime?: number }>;

  constructor(private maxWorkers: number = 4) {
    super();
    this.taskQueue = new Map();
    this.taskProgress = new Map();
    this.workers = new Map();
    this.priorityQueue = [];
    this.processingTasks = new Set();
    this.taskHistory = new Map();
    this.initializeWorkers();
  }

  private initializeWorkers(): void {
    for (let i = 0; i < this.maxWorkers; i++) {
      const workerId = `worker-${i}`;
      this.workers.set(workerId, {
        id: workerId,
        status: 'idle',
        performance: {
          averageProcessingTime: 0,
          successRate: 1,
          taskCount: 0,
        },
      });
    }
  }

  public async scheduleTask(task: AnalysisTask): Promise<void> {
    this.taskQueue.set(task.id, task);
    this.taskProgress.set(task.id, {
      taskId: task.id,
      progress: 0,
      status: 'queued',
    });

    this.updatePriorityQueue();
    this.emit('taskScheduled', task);
    await this.processNextTasks();
  }

  private updatePriorityQueue(): void {
    this.priorityQueue = Array.from(this.taskQueue.values())
      .sort((a, b) => {
        // Higher priority tasks come first
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        // Then consider dependencies
        const aDeps = this.getDependencyCount(a);
        const bDeps = this.getDependencyCount(b);
        if (aDeps !== bDeps) {
          return aDeps - bDeps;
        }
        // Finally, consider estimated complexity
        return a.estimatedComplexity - b.estimatedComplexity;
      })
      .map(task => task.id);
  }

  private getDependencyCount(task: AnalysisTask): number {
    return (
      task.dependencies?.filter(depId => !this.isTaskCompleted(depId)).length ??
      0
    );
  }

  private isTaskCompleted(taskId: string): boolean {
    return this.taskProgress.get(taskId)?.status === 'completed';
  }

  private async processNextTasks(): Promise<void> {
    const availableWorkers = this.getAvailableWorkers();
    const eligibleTasks = this.getEligibleTasks(availableWorkers.length);

    for (
      let i = 0;
      i < Math.min(availableWorkers.length, eligibleTasks.length);
      i++
    ) {
      const worker = availableWorkers[i];
      const taskId = eligibleTasks[i];
      const task = this.taskQueue.get(taskId);

      if (task) {
        await this.assignTaskToWorker(task, worker);
      }
    }
  }

  private getAvailableWorkers(): WorkerInfo[] {
    return Array.from(this.workers.values()).filter(
      worker => worker.status === 'idle'
    );
  }

  private getEligibleTasks(limit: number): string[] {
    return this.priorityQueue
      .filter(taskId => {
        const task = this.taskQueue.get(taskId);
        return (
          task &&
          !this.processingTasks.has(taskId) &&
          this.areDependenciesMet(task)
        );
      })
      .slice(0, limit);
  }

  private areDependenciesMet(task: AnalysisTask): boolean {
    return (
      !task.dependencies ||
      task.dependencies.every(depId => this.isTaskCompleted(depId))
    );
  }

  private async assignTaskToWorker(
    task: AnalysisTask,
    worker: WorkerInfo
  ): Promise<void> {
    this.processingTasks.add(task.id);
    worker.status = 'busy';
    worker.currentTask = task.id;
    this.taskHistory.set(task.id, { startTime: Date.now() });

    try {
      await this.processTask(task, worker);
      this.updateWorkerStats(worker, true);
    } catch (error) {
      this.updateWorkerStats(worker, false);
      this.handleTaskError(task, error as Error);
    } finally {
      this.cleanupTask(task, worker);
    }
  }

  private async processTask(
    task: AnalysisTask,
    worker: WorkerInfo
  ): Promise<void> {
    this.updateTaskProgress(task.id, {
      status: 'processing',
      progress: 0,
    });

    // Simulate task processing with progress updates
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      this.updateTaskProgress(task.id, {
        progress: (i / steps) * 100,
      });
    }

    this.updateTaskProgress(task.id, {
      status: 'completed',
      progress: 100,
    });
  }

  private updateTaskProgress(
    taskId: string,
    update: Partial<TaskProgress>
  ): void {
    const currentProgress = this.taskProgress.get(taskId);
    if (currentProgress) {
      this.taskProgress.set(taskId, { ...currentProgress, ...update });
      this.emit('taskProgress', this.taskProgress.get(taskId));
    }
  }

  private updateWorkerStats(worker: WorkerInfo, success: boolean): void {
    const taskId = worker.currentTask;
    if (!taskId) {return;}

    const history = this.taskHistory.get(taskId);
    if (!history) {return;}

    const processingTime = Date.now() - history.startTime;
    const performance = worker.performance;

    performance.taskCount++;
    performance.averageProcessingTime =
      (performance.averageProcessingTime * (performance.taskCount - 1) +
        processingTime) /
      performance.taskCount;
    performance.successRate =
      (performance.successRate * (performance.taskCount - 1) +
        (success ? 1 : 0)) /
      performance.taskCount;
  }

  private handleTaskError(task: AnalysisTask, error: Error): void {
    this.updateTaskProgress(task.id, {
      status: 'failed',
      error,
    });
    this.emit('taskError', { taskId: task.id, error });
  }

  private cleanupTask(task: AnalysisTask, worker: WorkerInfo): void {
    this.processingTasks.delete(task.id);
    worker.status = 'idle';
    worker.currentTask = undefined;
    this.taskHistory.get(task.id)!.endTime = Date.now();
    this.processNextTasks();
  }

  public getQueueStats(): QueueStats {
    const totalTasks = this.taskQueue.size;
    const activeTasks = this.processingTasks.size;
    const waitingTasks = totalTasks - activeTasks;

    const waitTimes = Array.from(this.taskHistory.values())
      .filter(history => history.endTime)
      .map(history => (history.endTime! - history.startTime) / 1000);

    const averageWaitTime =
      waitTimes.length > 0
        ? waitTimes.reduce((sum, time) => sum + time, 0) / waitTimes.length
        : 0;

    const busyWorkers = Array.from(this.workers.values()).filter(
      w => w.status === 'busy'
    ).length;
    const workerUtilization = (busyWorkers / this.workers.size) * 100;

    return {
      totalTasks,
      activeTasks,
      waitingTasks,
      averageWaitTime,
      workerUtilization,
    };
  }

  public getWorkerStats(): WorkerInfo[] {
    return Array.from(this.workers.values());
  }

  public clearQueue(): void {
    this.taskQueue.clear();
    this.taskProgress.clear();
    this.priorityQueue = [];
    this.processingTasks.clear();
    this.taskHistory.clear();
    this.emit('queueCleared');
  }
}
