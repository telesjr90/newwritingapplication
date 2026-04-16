import {
  EnhancedPipelineConfig,
  EnhancedPipelineStage,
  EnhancedPipelineTask,
} from '../config/enhancedPipeline';

export interface PipelineEvent {
  type: 'stage_started' | 'stage_completed' | 'task_started' | 'task_completed' | 'error';
  stage: string;
  task?: string;
  message?: string;
  error?: Error;
  timestamp: number;
}

export interface PipelineResults {
  [key: string]: any;
  metadata: {
    startTime: number;
    endTime: number;
    totalDuration: number;
    memoryUsage: number;
    stageResults: {
      [key: string]: {
        duration: number;
        tasks: {
          [key: string]: {
            duration: number;
            status: 'completed' | 'failed';
            error?: string;
          };
        };
      };
    };
  };
}

export class EnhancedPipelineEngine {
  private results: Partial<PipelineResults> = {};
  private activeTasks: Set<string> = new Set();
  private startTime = 0;
  private memoryUsage = 0;

  constructor(
    private config: EnhancedPipelineConfig,
    private onEvent: (event: PipelineEvent) => void
  ) {
    this.results.metadata = {
      startTime: 0,
      endTime: 0,
      totalDuration: 0,
      memoryUsage: 0,
      stageResults: {},
    };
  }

  async execute(): Promise<PipelineResults> {
    this.startTime = performance.now();
    this.results.metadata!.startTime = this.startTime;

    try {
      for (const stage of this.config.stages) {
        await this.executeStage(stage);
      }

      const endTime = performance.now();
      this.results.metadata!.endTime = endTime;
      this.results.metadata!.totalDuration = endTime - this.startTime;
      this.results.metadata!.memoryUsage = this.memoryUsage;

      return this.results as PipelineResults;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private async executeStage(stage: EnhancedPipelineStage): Promise<void> {
    const stageStartTime = performance.now();
    this.emitEvent('stage_started', stage.id);

    try {
      const tasks = this.getExecutableTasksForStage(stage);
      const timeout = this.config.timeouts?.[stage.id] || 5000;

      // Initialize stage results
      this.results.metadata!.stageResults[stage.id] = {
        duration: 0,
        tasks: {},
      };

      await Promise.race([
        this.executeTasksInBatches(stage, tasks),
        this.createTimeout(timeout, stage.id),
      ]);

      const stageDuration = performance.now() - stageStartTime;
      this.results.metadata!.stageResults[stage.id].duration = stageDuration;
      this.emitEvent('stage_completed', stage.id);
    } catch (error) {
      this.handleStageError(error, stage);
      throw error;
    }
  }

  private async executeTasksInBatches(
    stage: EnhancedPipelineStage,
    tasks: EnhancedPipelineTask[]
  ): Promise<void> {
    const batchSize = this.config.concurrentTasks || 2;
    const sortedTasks = this.sortTasksByPriority(tasks);

    for (let i = 0; i < sortedTasks.length; i += batchSize) {
      const batch = sortedTasks.slice(i, i + batchSize);
      await Promise.all(batch.map(task => this.executeTask(stage.id, task)));
    }
  }

  private async executeTask(stageId: string, task: EnhancedPipelineTask): Promise<void> {
    if (this.activeTasks.has(task.id)) return;

    const taskStartTime = performance.now();
    this.activeTasks.add(task.id);
    this.emitEvent('task_started', stageId, task.id);

    try {
      // Check dependencies
      if (task.dependencies) {
        for (const depId of task.dependencies) {
          if (!this.isTaskCompleted(depId)) {
            throw new Error(`Dependency ${depId} not completed for task ${task.id}`);
          }
        }
      }

      // Execute task implementation (to be implemented by specific task handlers)
      await this.executeTaskImplementation(stageId, task);

      const taskDuration = performance.now() - taskStartTime;
      this.results.metadata!.stageResults[stageId].tasks[task.id] = {
        duration: taskDuration,
        status: 'completed',
      };

      this.checkMemoryUsage();
    } catch (error) {
      this.handleTaskError(error, stageId, task);
      throw error;
    } finally {
      this.activeTasks.delete(task.id);
      this.emitEvent('task_completed', stageId, task.id);
    }
  }

  private async executeTaskImplementation(
    stageId: string,
    task: EnhancedPipelineTask
  ): Promise<void> {
    // This method should be overridden or injected with specific task implementations
    // For now, we'll simulate task execution with a timeout
    await new Promise(resolve => setTimeout(resolve, task.timeout || 100));
  }

  private getExecutableTasksForStage(stage: EnhancedPipelineStage): EnhancedPipelineTask[] {
    return stage.tasks.filter(task => {
      if (!task.dependencies) return true;
      return task.dependencies.every(depId => this.isTaskCompleted(depId));
    });
  }

  private sortTasksByPriority(tasks: EnhancedPipelineTask[]): EnhancedPipelineTask[] {
    const priorityMap = { high: 0, medium: 1, low: 2 };
    return [...tasks].sort((a, b) => priorityMap[a.priority] - priorityMap[b.priority]);
  }

  private isTaskCompleted(taskId: string): boolean {
    for (const stageResults of Object.values(this.results.metadata!.stageResults)) {
      if (stageResults.tasks[taskId]?.status === 'completed') return true;
    }
    return false;
  }

  private createTimeout(ms: number, stageId: string): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Stage ${stageId} timeout after ${ms}ms`)), ms)
    );
  }

  private checkMemoryUsage(): void {
    const used = process.memoryUsage().heapUsed;
    this.memoryUsage = Math.max(this.memoryUsage, used);

    if (this.config.maxMemoryUsage && used > this.config.maxMemoryUsage) {
      throw new Error(`Memory usage exceeded limit: ${used} bytes`);
    }
  }

  private handleError(error: any): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    this.emitEvent('error', '', '', errorMessage, error);
  }

  private handleStageError(error: any, stage: EnhancedPipelineStage): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    this.emitEvent('error', stage.id, '', errorMessage, error);
  }

  private handleTaskError(error: any, stageId: string, task: EnhancedPipelineTask): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    this.results.metadata!.stageResults[stageId].tasks[task.id] = {
      duration: 0,
      status: 'failed',
      error: errorMessage,
    };
    this.emitEvent('error', stageId, task.id, errorMessage, error);
  }

  private emitEvent(
    type: PipelineEvent['type'],
    stage: string,
    task?: string,
    message?: string,
    error?: Error
  ): void {
    this.onEvent({
      type,
      stage,
      task,
      message,
      error,
      timestamp: performance.now(),
    });
  }
}
