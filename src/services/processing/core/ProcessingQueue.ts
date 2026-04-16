import { ProcessingOptions } from '@/services/processing/core/types/Processing';
import { WorkerPool, WorkerTask } from '@/services/processing/core/WorkerPool';

export interface ProcessingTask extends WorkerTask {
  status: TaskStatus;
  progress: number;
  error?: Error;
  startTime?: Date;
  endTime?: Date;
}

export enum TaskStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum TaskPriority {
  HIGH = 0,
  MEDIUM = 1,
  LOW = 2,
}

export class ProcessingQueue {
  private queue: ProcessingTask[];
  private workerPool: WorkerPool;
  private activeTasksMap: Map<string, ProcessingTask>;
  private maxConcurrent: number;

  constructor(maxConcurrent: number = 4) {
    this.queue = [];
    this.workerPool = new WorkerPool(maxConcurrent);
    this.activeTasksMap = new Map();
    this.maxConcurrent = maxConcurrent;
  }

  public async addTask(
    text: string,
    options: ProcessingOptions,
    priority: TaskPriority = TaskPriority.MEDIUM
  ): Promise<string> {
    const task: ProcessingTask = {
      id: this.generateTaskId(),
      text,
      options,
      priority,
      status: TaskStatus.QUEUED,
      progress: 0,
    };

    this.queue.push(task);
    this.sortQueue();
    await this.processNextTask();

    return task.id;
  }

  private generateTaskId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => a.priority - b.priority);
  }

  private async processNextTask(): Promise<void> {
    if (
      this.activeTasksMap.size >= this.maxConcurrent ||
      this.queue.length === 0
    ) {
      return;
    }

    const task = this.queue.shift();
    if (!task) {return;}

    try {
      task.status = TaskStatus.PROCESSING;
      task.startTime = new Date();
      this.activeTasksMap.set(task.id, task);

      await this.workerPool.addTask(task);

      task.status = TaskStatus.COMPLETED;
      task.progress = 100;
      task.endTime = new Date();
    } catch (error) {
      task.status = TaskStatus.FAILED;
      task.error = error;
      console.error(`Task ${task.id} failed:`, error);
    } finally {
      this.activeTasksMap.delete(task.id);
      await this.processNextTask();
    }
  }

  public getTaskStatus(taskId: string): ProcessingTask | undefined {
    return (
      this.activeTasksMap.get(taskId) ||
      this.queue.find(task => task.id === taskId)
    );
  }

  public cancelTask(taskId: string): boolean {
    const queueIndex = this.queue.findIndex(task => task.id === taskId);
    if (queueIndex !== -1) {
      this.queue.splice(queueIndex, 1);
      return true;
    }
    return false;
  }

  public getQueueStatus(): {
    queueLength: number;
    activeTasks: number;
    totalTasks: number;
  } {
    return {
      queueLength: this.queue.length,
      activeTasks: this.activeTasksMap.size,
      totalTasks: this.queue.length + this.activeTasksMap.size,
    };
  }

  public isIdle(): boolean {
    return this.queue.length === 0 && this.activeTasksMap.size === 0;
  }
}
