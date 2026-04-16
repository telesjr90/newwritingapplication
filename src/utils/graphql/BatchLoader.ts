import DataLoader from 'dataloader';
import { performanceMonitor } from '@/utils/graphql/performance/monitor';

export interface BatchLoaderOptions<K, V> {
  maxBatchSize?: number;
  cacheKeyFn?: (key: K) => string;
  batchScheduleFn?: (callback: () => void) => void;
}

export class BatchLoader<K, V> {
  private loader: DataLoader<K, V>;
  private options: Required<BatchLoaderOptions<K, V>>;

  constructor(
    batchFn: (keys: readonly K[]) => Promise<V[]>,
    options: BatchLoaderOptions<K, V> = {}
  ) {
    this.options = {
      maxBatchSize: options.maxBatchSize || 100,
      cacheKeyFn: options.cacheKeyFn || (key => String(key)),
      batchScheduleFn: options.batchScheduleFn || (callback => process.nextTick(callback))
    };

    this.loader = new DataLoader<K, V>(
      async (keys: readonly K[]) => {
        performanceMonitor.mark('batch-loader-start');
        try {
          const results = await batchFn(keys);
          return results;
        } finally {
          performanceMonitor.mark('batch-loader-end');
          performanceMonitor.measure(
            'batch-loader-execution',
            'batch-loader-start',
            'batch-loader-end'
          );
        }
      },
      {
        maxBatchSize: this.options.maxBatchSize,
        cacheKeyFn: this.options.cacheKeyFn,
        batchScheduleFn: this.options.batchScheduleFn
      }
    );
  }

  public async load(key: K): Promise<V> {
    return this.loader.load(key);
  }

  public async loadMany(keys: K[]): Promise<V[]> {
    return this.loader.loadMany(keys);
  }

  public prime(key: K, value: V): void {
    this.loader.prime(key, value);
  }

  public clear(key: K): void {
    this.loader.clear(key);
  }

  public clearAll(): void {
    this.loader.clearAll();
  }
} 
