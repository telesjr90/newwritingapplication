interface ThrottleConfig {
  minInterval: number;  // Minimum time between analyses in ms
  maxQueueSize: number; // Maximum number of pending analyses
}

export class AnalysisThrottler {
  private static instance: AnalysisThrottler;
  private lastAnalysisTime: number = 0;
  private analysisQueue: Array<() => Promise<any>> = [];
  private isProcessing: boolean = false;
  private config: ThrottleConfig = {
    minInterval: 500,    // Default 500ms between analyses
    maxQueueSize: 10     // Default max 10 pending analyses
  };

  private constructor() {}

  static getInstance(): AnalysisThrottler {
    if (!AnalysisThrottler.instance) {
      AnalysisThrottler.instance = new AnalysisThrottler();
    }
    return AnalysisThrottler.instance;
  }

  configure(config: Partial<ThrottleConfig>): void {
    this.config = { ...this.config, ...config };
  }

  async scheduleAnalysis<T>(analysisFunction: () => Promise<T>): Promise<T> {
    // If queue is full, remove oldest pending analysis
    if (this.analysisQueue.length >= this.config.maxQueueSize) {
      this.analysisQueue.shift();
    }

    // Create a promise that will resolve with the analysis result
    return new Promise((resolve, reject) => {
      this.analysisQueue.push(async () => {
        try {
          const result = await analysisFunction();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      // Start processing if not already running
      if (!this.isProcessing) {
        this.processQueue();
      }
    });
  }

  private async processQueue(): Promise<void> {
    if (this.analysisQueue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;

    // Calculate time to wait before next analysis
    const timeSinceLastAnalysis = Date.now() - this.lastAnalysisTime;
    const timeToWait = Math.max(0, this.config.minInterval - timeSinceLastAnalysis);

    // Wait if necessary
    if (timeToWait > 0) {
      await new Promise(resolve => setTimeout(resolve, timeToWait));
    }

    // Process next analysis in queue
    const nextAnalysis = this.analysisQueue.shift();
    if (nextAnalysis) {
      try {
        this.lastAnalysisTime = Date.now();
        await nextAnalysis();
      } catch (error) {
        console.error('Analysis error:', error);
      }
    }

    // Continue processing queue
    this.processQueue();
  }

  clearQueue(): void {
    this.analysisQueue = [];
  }

  getQueueLength(): number {
    return this.analysisQueue.length;
  }

  isQueueFull(): boolean {
    return this.analysisQueue.length >= this.config.maxQueueSize;
  }
}
