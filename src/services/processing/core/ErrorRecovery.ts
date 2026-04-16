import { ProcessingOptions } from '@/services/processing/core/types/Processing';
import { ProcessingTask } from '@/services/processing/core/ProcessingQueue';

export interface ErrorContext {
  taskId: string;
  error: Error;
  retryCount: number;
  lastAttempt: Date;
  originalOptions: ProcessingOptions;
}

export class ErrorRecovery {
  private readonly maxRetries: number = 3;
  private readonly retryDelay: number = 1000; // 1 second
  private errorLog: Map<string, ErrorContext>;
  private recoveryStrategies: Map<string, RecoveryStrategy>;

  constructor() {
    this.errorLog = new Map();
    this.recoveryStrategies = new Map();
    this.initializeRecoveryStrategies();
  }

  private initializeRecoveryStrategies(): void {
    this.recoveryStrategies.set('ChunkProcessingError', {
      maxRetries: 3,
      shouldRetry: context => context.retryCount < 3,
      recover: async context => ({
        ...context.originalOptions,
        chunkSize: Math.floor(context.originalOptions.maxChunkSize * 0.75),
      }),
    });

    this.recoveryStrategies.set('MemoryError', {
      maxRetries: 2,
      shouldRetry: context => context.retryCount < 2,
      recover: async context => ({
        ...context.originalOptions,
        maxChunkSize: Math.floor(context.originalOptions.maxChunkSize * 0.5),
        parallelProcessing: false,
      }),
    });
  }

  public async handleError(
    task: ProcessingTask,
    error: Error
  ): Promise<ProcessingOptions | null> {
    const errorContext = this.getOrCreateErrorContext(task, error);
    const strategy = this.getRecoveryStrategy(error);

    if (!strategy || !strategy.shouldRetry(errorContext)) {
      return null;
    }

    errorContext.retryCount++;
    errorContext.lastAttempt = new Date();
    this.errorLog.set(task.id, errorContext);

    await this.delay(this.retryDelay * errorContext.retryCount);
    return strategy.recover(errorContext);
  }

  private getOrCreateErrorContext(
    task: ProcessingTask,
    error: Error
  ): ErrorContext {
    const existing = this.errorLog.get(task.id);
    if (existing) {
      return existing;
    }

    const context: ErrorContext = {
      taskId: task.id,
      error,
      retryCount: 0,
      lastAttempt: new Date(),
      originalOptions: task.options,
    };

    this.errorLog.set(task.id, context);
    return context;
  }

  private getRecoveryStrategy(error: Error): RecoveryStrategy | undefined {
    // Determine the error type and return appropriate strategy
    const errorType = this.classifyError(error);
    return this.recoveryStrategies.get(errorType);
  }

  private classifyError(error: Error): string {
    if (error.message.includes('memory')) {
      return 'MemoryError';
    }
    return 'ChunkProcessingError';
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  public getErrorStats(): Map<string, number> {
    const stats = new Map<string, number>();
    this.errorLog.forEach(context => {
      const errorType = this.classifyError(context.error);
      stats.set(errorType, (stats.get(errorType) || 0) + 1);
    });
    return stats;
  }

  public clearErrorLog(taskId: string): void {
    this.errorLog.delete(taskId);
  }
}

interface RecoveryStrategy {
  maxRetries: number;
  shouldRetry: (context: ErrorContext) => boolean;
  recover: (context: ErrorContext) => Promise<ProcessingOptions>;
}
