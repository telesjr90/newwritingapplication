import { EventEmitter } from 'events';
import { z } from 'zod';

export interface BatchConfig {
  batchSize: number;
  concurrency: number;
  retryAttempts: number;
  retryDelay: number;
  timeout: number;
}

const BatchConfigSchema = z.object({
  batchSize: z.number().min(1),
  concurrency: z.number().min(1),
  retryAttempts: z.number().min(0),
  retryDelay: z.number().min(0),
  timeout: z.number().min(0)
});

export class BatchError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'BatchError';
  }
}

export interface BatchResult<T, R> {
  input: T;
  output?: R;
  error?: Error;
  retries: number;
}

export interface BatchStats {
  total: number;
  completed: number;
  failed: number;
  retries: number;
  duration: number;
}

export class BatchProcessor<T, R> extends EventEmitter {
  private readonly config: BatchConfig;
  private active: number = 0;
  private queue: T[] = [];
  private results: BatchResult<T, R>[] = [];
  private startTime: number = 0;
  private stats: BatchStats = {
    total: 0,
    completed: 0,
    failed: 0,
    retries: 0,
    duration: 0
  };

  constructor(
    private readonly processor: (item: T) => Promise<R>,
    config: Partial<BatchConfig> = {}
  ) {
    super();
    this.config = BatchConfigSchema.parse({
      batchSize: 100,
      concurrency: 5,
      retryAttempts: 3,
      retryDelay: 1000,
      timeout: 30000,
      ...config
    });
  }

  private async processItem(item: T, attempt: number = 0): Promise<BatchResult<T, R>> {
    try {
      const output = await Promise.race([
        this.processor(item),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Operation timed out')), this.config.timeout);
        })
      ]);

      return {
        input: item,
        output,
        retries: attempt
      };
    } catch (error) {
      if (attempt < this.config.retryAttempts) {
        this.stats.retries++;
        this.emit('retry', { item, error, attempt });
        await new Promise(resolve => setTimeout(resolve, this.config.retryDelay));
        return this.processItem(item, attempt + 1);
      }

      this.stats.failed++;
      return {
        input: item,
        error: error instanceof Error ? error : new Error(String(error)),
        retries: attempt
      };
    }
  }

  private async processBatch(batch: T[]): Promise<void> {
    const promises = batch.map(item => {
      this.active++;
      return this.processItem(item)
        .then(result => {
          this.results.push(result);
          if (!result.error) {
            this.stats.completed++;
          }
          this.emit('progress', { ...this.stats, active: this.active });
        })
        .finally(() => {
          this.active--;
        });
    });

    await Promise.all(promises);
  }

  public async process(items: T[]): Promise<BatchResult<T, R>[]> {
    this.queue = [...items];
    this.results = [];
    this.stats = {
      total: items.length,
      completed: 0,
      failed: 0,
      retries: 0,
      duration: 0
    };
    this.startTime = Date.now();

    try {
      while (this.queue.length > 0) {
        const batchSize = Math.min(
          this.config.batchSize,
          Math.ceil((this.config.concurrency - this.active) * 1.5)
        );
        
        if (batchSize > 0 && this.active < this.config.concurrency) {
          const batch = this.queue.splice(0, batchSize);
          await this.processBatch(batch);
        } else {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // Wait for any remaining active processes
      while (this.active > 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      this.stats.duration = Date.now() - this.startTime;
      this.emit('complete', this.stats);
      return this.results;
    } catch (error) {
      throw new BatchError('Batch processing failed', error);
    }
  }

  public getStats(): BatchStats {
    return {
      ...this.stats,
      duration: this.startTime ? Date.now() - this.startTime : 0
    };
  }

  public pause(): void {
    this.emit('pause');
  }

  public resume(): void {
    this.emit('resume');
  }

  public abort(): void {
    this.queue = [];
    this.emit('abort');
  }
} 