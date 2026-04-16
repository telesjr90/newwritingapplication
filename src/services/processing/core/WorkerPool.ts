import { ProcessingOptions } from '@/services/processing/core/types/Processing';

export interface WorkerTask {
  id: string;
  text: string;
  options: ProcessingOptions;
  priority: number;
}

export interface Worker {
  id: string;
  busy: boolean;
  taskId?: string;
  performance: WorkerPerformance;
}

interface WorkerPerformance {
  averageProcessingTime: number;
  successRate: number;
  tasksCompleted: number;
  lastActive: Date;
}

export class WorkerPool {
  private workers: Map<string, Worker>;
  private taskQueue: WorkerTask[];
  private maxWorkers: number;

  constructor(maxWorkers: number = 4) {
    this.workers = new Map();
    this.taskQueue = [];
    this.maxWorkers = maxWorkers;
    this.initializeWorkers();
  }

  private initializeWorkers(): void {
    for (let i = 0; i < this.maxWorkers; i++) {
      const worker: Worker = {
        id: `worker-${i}`,
        busy: false,
        performance: {
          averageProcessingTime: 0,
          successRate: 1,
          tasksCompleted: 0,
          lastActive: new Date(),
        },
      };
      this.workers.set(worker.id, worker);
    }
  }

  public async addTask(task: WorkerTask): Promise<void> {
    this.taskQueue.push(task);
    await this.processNextTask();
  }

  public getAvailableWorker(): Worker | null {
    for (const [_, worker] of this.workers) {
      if (!worker.busy) {
        return worker;
      }
    }
    return null;
  }

  private async processNextTask(): Promise<void> {
    if (this.taskQueue.length === 0) {return;}

    const availableWorker = this.getAvailableWorker();
    if (!availableWorker) {return;}

    const task = this.taskQueue.shift();
    if (!task) {return;}

    try {
      availableWorker.busy = true;
      availableWorker.taskId = task.id;

      // Process the task
      await this.executeTask(availableWorker, task);

      // Update worker stats
      this.updateWorkerStats(availableWorker, true);
    } catch (error) {
      console.error(`Worker ${availableWorker.id} failed:`, error);
      this.updateWorkerStats(availableWorker, false);
    } finally {
      // Reset worker state
      availableWorker.busy = false;
      availableWorker.taskId = undefined;

      // Process next task if available
      await this.processNextTask();
    }
  }

  private async executeTask(worker: Worker, task: WorkerTask): Promise<void> {
    // TODO: Implement actual worker thread processing
    // This is a placeholder for the actual implementation
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private updateWorkerStats(worker: Worker, success: boolean): void {
    const stats = worker.performance;
    stats.tasksCompleted++;
    stats.lastActive = new Date();

    // Update success rate
    const totalTasks = stats.tasksCompleted;
    stats.successRate = success
      ? (stats.successRate * (totalTasks - 1) + 1) / totalTasks
      : (stats.successRate * (totalTasks - 1)) / totalTasks;
  }

  public getWorkerStats(): Map<string, WorkerPerformance> {
    const stats = new Map<string, WorkerPerformance>();
    this.workers.forEach((worker, id) => {
      stats.set(id, { ...worker.performance });
    });
    return stats;
  }

  public getQueueLength(): number {
    return this.taskQueue.length;
  }

  public isIdle(): boolean {
    return (
      this.taskQueue.length === 0 &&
      Array.from(this.workers.values()).every(w => !w.busy)
    );
  }
}
