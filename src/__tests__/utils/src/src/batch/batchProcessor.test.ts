import { BatchProcessor, BatchConfig, BatchError, BatchResult } from '../../../utils/batch/batchProcessor';

describe('BatchProcessor', () => {
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  describe('constructor', () => {
    it('should create instance with default config', () => {
      const processor = new BatchProcessor(async () => {});
      expect(processor).toBeInstanceOf(BatchProcessor);
    });

    it('should create instance with custom config', () => {
      const config: Partial<BatchConfig> = {
        batchSize: 50,
        concurrency: 3,
        retryAttempts: 2
      };
      const processor = new BatchProcessor(async () => {}, config);
      expect(processor).toBeInstanceOf(BatchProcessor);
    });

    it('should throw error with invalid config', () => {
      expect(() => new BatchProcessor(async () => {}, { batchSize: 0 }))
        .toThrow(Error);
    });
  });

  describe('process', () => {
    it('should process items successfully', async () => {
      const items = [1, 2, 3, 4, 5];
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item),
        { batchSize: 2, concurrency: 2 }
      );

      const results = await processor.process(items);
      expect(results).toHaveLength(5);
      expect(results.every(r => !r.error)).toBe(true);
      expect(results.map(r => r.output)).toEqual(['1', '2', '3', '4', '5']);
    });

    it('should handle errors and retries', async () => {
      const items = [1, 2, 3];
      let attempts = new Map<number, number>();

      const processor = new BatchProcessor<number, string>(
        async (item) => {
          const count = (attempts.get(item) || 0) + 1;
          attempts.set(item, count);

          if (item === 2 && count <= 2) {
            throw new Error('Retry me');
          }
          return String(item);
        },
        {
          batchSize: 1,
          concurrency: 1,
          retryAttempts: 2,
          retryDelay: 100
        }
      );

      const results = await processor.process(items);
      expect(results).toHaveLength(3);
      expect(results[0].output).toBe('1');
      expect(results[1].output).toBe('2');
      expect(results[2].output).toBe('3');
      expect(attempts.get(2)).toBe(3); // Original attempt + 2 retries
    });

    it('should handle timeout', async () => {
      const processor = new BatchProcessor<number, string>(
        async () => {
          await delay(200);
          return 'done';
        },
        { timeout: 100 }
      );

      const results = await processor.process([1]);
      expect(results[0].error?.message).toBe('Operation timed out');
    });

    it('should respect concurrency limit', async () => {
      const maxConcurrent = 3;
      let currentConcurrent = 0;
      let maxObservedConcurrent = 0;

      const processor = new BatchProcessor<number, void>(
        async () => {
          currentConcurrent++;
          maxObservedConcurrent = Math.max(maxObservedConcurrent, currentConcurrent);
          await delay(50);
          currentConcurrent--;
        },
        {
          batchSize: 10,
          concurrency: maxConcurrent
        }
      );

      await processor.process(Array(10).fill(0));
      expect(maxObservedConcurrent).toBeLessThanOrEqual(maxConcurrent);
    });

    it('should emit progress events', async () => {
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item),
        { batchSize: 1 }
      );

      const progressEvents: any[] = [];
      processor.on('progress', (stats) => {
        progressEvents.push(stats);
      });

      await processor.process([1, 2, 3]);
      expect(progressEvents.length).toBeGreaterThan(0);
      expect(progressEvents[progressEvents.length - 1].completed).toBe(3);
    });

    it('should emit retry events', async () => {
      const processor = new BatchProcessor<number, string>(
        async () => {
          throw new Error('Retry me');
        },
        {
          retryAttempts: 2,
          retryDelay: 100
        }
      );

      const retryEvents: any[] = [];
      processor.on('retry', (event) => {
        retryEvents.push(event);
      });

      await processor.process([1]);
      expect(retryEvents.length).toBe(2);
    });

    it('should emit complete event', async () => {
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item)
      );

      let completeEvent: any;
      processor.on('complete', (stats) => {
        completeEvent = stats;
      });

      await processor.process([1, 2, 3]);
      expect(completeEvent).toBeDefined();
      expect(completeEvent.total).toBe(3);
      expect(completeEvent.completed).toBe(3);
    });
  });

  describe('control methods', () => {
    it('should get current stats', async () => {
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item)
      );

      const items = [1, 2, 3];
      const processPromise = processor.process(items);
      
      await delay(50);
      const stats = processor.getStats();
      expect(stats.total).toBe(3);
      
      await processPromise;
    });

    it('should emit pause event', (done) => {
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item)
      );

      processor.on('pause', () => {
        done();
      });

      processor.pause();
    });

    it('should emit resume event', (done) => {
      const processor = new BatchProcessor<number, string>(
        async (item) => String(item)
      );

      processor.on('resume', () => {
        done();
      });

      processor.resume();
    });

    it('should abort processing', async () => {
      const processor = new BatchProcessor<number, string>(
        async (item) => {
          await delay(100);
          return String(item);
        },
        { batchSize: 1 }
      );

      let aborted = false;
      processor.on('abort', () => {
        aborted = true;
      });

      const processPromise = processor.process([1, 2, 3]);
      await delay(50);
      processor.abort();

      const results = await processPromise;
      expect(aborted).toBe(true);
      expect(results.length).toBeLessThan(3);
    });
  });
}); 