import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface BatchConfig {
  enabled: boolean;
  maxBatchSize: number;
  batchTimeout: number;
}

interface BatchedRequest {
  id: string;
  query: string;
  variables: any;
  resolve: (result: any) => void;
  reject: (error: Error) => void;
}

interface BatchedResponse {
  id: string;
  data?: any;
  errors?: any[];
}

export class GraphQLBatcher {
  private config: BatchConfig;
  private currentBatch: BatchedRequest[];
  private batchTimeout: NodeJS.Timeout | null;
  private processingBatch: boolean;

  constructor(config: BatchConfig) {
    this.config = config;
    this.currentBatch = [];
    this.batchTimeout = null;
    this.processingBatch = false;
  }

  public async addToBatch(request: any): Promise<any> {
    if (!this.config.enabled) {
      return this.executeRequest(request);
    }

    return new Promise((resolve, reject) => {
      const batchedRequest: BatchedRequest = {
        id: this.generateRequestId(),
        query: request.query,
        variables: request.variables,
        resolve,
        reject,
      };

      this.currentBatch.push(batchedRequest);
      PerformanceMonitor.recordMetric('batched_requests', 1);

      if (this.currentBatch.length >= this.config.maxBatchSize) {
        // Batch is full, process immediately
        this.processBatch();
      } else if (!this.batchTimeout) {
        // Start timeout for batch processing
        this.batchTimeout = setTimeout(() => {
          this.processBatch();
        }, this.config.batchTimeout);
      }
    });
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async processBatch(): Promise<void> {
    if (this.processingBatch || this.currentBatch.length === 0) {
      return;
    }

    // Clear timeout if it exists
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    this.processingBatch = true;
    const batchToProcess = [...this.currentBatch];
    this.currentBatch = [];

    try {
      const startTime = Date.now();
      
      // Prepare batch query
      const batchQuery = this.prepareBatchQuery(batchToProcess);
      
      // Execute batch query
      const results = await this.executeBatchQuery(batchQuery);
      
      // Distribute results
      this.distributeBatchResults(batchToProcess, results);

      // Record metrics
      const processingTime = Date.now() - startTime;
      PerformanceMonitor.recordMetric('batch_processing_time', processingTime);
      PerformanceMonitor.recordMetric('batch_size', batchToProcess.length);
      PerformanceMonitor.recordMetric('batch_success', 1);

      devLogger.info('Processed GraphQL batch', {
        batchSize: batchToProcess.length,
        processingTime,
      });
    } catch (error) {
      // Handle batch execution error
      devLogger.error('Batch processing failed', { error });
      PerformanceMonitor.recordMetric('batch_failure', 1);

      // Reject all requests in the batch
      batchToProcess.forEach(request => {
        request.reject(new Error('Batch processing failed'));
      });
    } finally {
      this.processingBatch = false;

      // Process next batch if there are pending requests
      if (this.currentBatch.length > 0) {
        this.processBatch();
      }
    }
  }

  private prepareBatchQuery(batch: BatchedRequest[]): any {
    // Combine individual queries into a single batch query
    const queries = batch.map(request => ({
      id: request.id,
      query: request.query,
      variables: request.variables,
    }));

    return {
      query: `
        query BatchQuery {
          ${queries.map((q, i) => `
            req_${i}: ${q.query}
          `).join('\n')}
        }
      `,
      variables: queries.reduce((vars, q, i) => ({
        ...vars,
        [`req_${i}_variables`]: q.variables,
      }), {}),
    };
  }

  private async executeBatchQuery(batchQuery: any): Promise<BatchedResponse[]> {
    try {
      // Execute the combined query
      const response = await this.executeRequest(batchQuery);

      // Transform response into individual results
      return Object.entries(response.data).map(([key, data]) => ({
        id: key.replace('req_', ''),
        data,
      }));
    } catch (error) {
      devLogger.error('Batch query execution failed', { error });
      throw error;
    }
  }

  private distributeBatchResults(batch: BatchedRequest[], results: BatchedResponse[]): void {
    const resultMap = new Map(results.map(r => [r.id, r]));

    batch.forEach(request => {
      const result = resultMap.get(request.id);
      if (result) {
        if (result.errors) {
          request.reject(new Error(result.errors[0].message));
        } else {
          request.resolve(result.data);
        }
      } else {
        request.reject(new Error('No result found for request'));
      }
    });
  }

  private async executeRequest(request: any): Promise<any> {
    // Implement actual GraphQL request execution
    // This would typically use a GraphQL client to send the request
    return {};
  }

  public updateConfig(config: Partial<BatchConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  public cleanup(): void {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    // Reject any pending requests
    this.currentBatch.forEach(request => {
      request.reject(new Error('GraphQL batcher is shutting down'));
    });
    this.currentBatch = [];
  }
} 
