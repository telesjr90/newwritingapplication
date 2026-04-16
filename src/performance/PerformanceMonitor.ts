import { performance } from 'perf_hooks';

interface PerformanceMetrics {
  taskDuration: number;
  memoryUsage: {
    heapUsed: number;
    heapTotal: number;
    external: number;
    arrayBuffers: number;
  };
  cpuUsage: number;
}

interface TaskMetrics {
  taskId: string;
  taskType: 'analysis' | 'worker-communication' | 'text-processing';
  startTime: number;
  endTime?: number;
  metrics?: PerformanceMetrics;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private tasks: Map<string, TaskMetrics> = new Map();
  private thresholds = {
    taskDuration: 1000, // 1 second
    heapUsage: 512 * 1024 * 1024, // 512MB
    cpuUsage: 80, // 80%
  };

  private constructor() {
    // Private constructor for singleton
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTask(taskId: string, taskType: TaskMetrics['taskType']): void {
    this.tasks.set(taskId, {
      taskId,
      taskType,
      startTime: performance.now(),
    });
  }

  async endTask(taskId: string): Promise<PerformanceMetrics | null> {
    const task = this.tasks.get(taskId);
    if (!task) return null;

    task.endTime = performance.now();
    task.metrics = await this.collectMetrics(task);

    this.optimizeIfNeeded(task);
    return task.metrics;
  }

  private async collectMetrics(task: TaskMetrics): Promise<PerformanceMetrics> {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = await this.measureCPUUsage();

    return {
      taskDuration: task.endTime! - task.startTime,
      memoryUsage: {
        heapUsed: memoryUsage.heapUsed,
        heapTotal: memoryUsage.heapTotal,
        external: memoryUsage.external,
        arrayBuffers: memoryUsage.arrayBuffers,
      },
      cpuUsage,
    };
  }

  private async measureCPUUsage(): Promise<number> {
    const startUsage = process.cpuUsage();
    await new Promise(resolve => setTimeout(resolve, 100)); // Sample over 100ms
    const endUsage = process.cpuUsage(startUsage);

    const totalUsage = endUsage.user + endUsage.system;
    return (totalUsage / 1000000) * 10; // Convert to percentage
  }

  private optimizeIfNeeded(
    task: TaskMetrics & { metrics: PerformanceMetrics }
  ): void {
    const { metrics } = task;

    if (metrics.taskDuration > this.thresholds.taskDuration) {
      this.optimizeTaskDuration(task);
    }

    if (metrics.memoryUsage.heapUsed > this.thresholds.heapUsage) {
      this.optimizeMemoryUsage(task);
    }

    if (metrics.cpuUsage > this.thresholds.cpuUsage) {
      this.optimizeCPUUsage(task);
    }
  }

  private optimizeTaskDuration(task: TaskMetrics): void {
    switch (task.taskType) {
      case 'analysis':
        // Implement analysis optimization strategies
        this.optimizeAnalysis();
        break;
      case 'worker-communication':
        // Implement worker communication optimization
        this.optimizeWorkerCommunication();
        break;
      case 'text-processing':
        // Implement text processing optimization
        this.optimizeTextProcessing();
        break;
    }
  }

  private optimizeMemoryUsage(task: TaskMetrics): void {
    // Implement memory optimization strategies
    global.gc?.(); // Request garbage collection if available
    this.cleanupUnusedResources();
  }

  private optimizeCPUUsage(task: TaskMetrics): void {
    // Implement CPU usage optimization strategies
    this.adjustWorkerPool();
    this.throttleNonCriticalTasks();
  }

  private optimizeAnalysis(): void {
    // Implement batching for analysis tasks
    // Cache frequently accessed results
    // Implement progressive loading for large datasets
  }

  private optimizeWorkerCommunication(): void {
    // Implement message batching
    // Optimize serialization/deserialization
    // Implement worker pool scaling
  }

  private optimizeTextProcessing(): void {
    // Implement text chunking
    // Cache processed results
    // Implement incremental processing
  }

  private cleanupUnusedResources(): void {
    // Clear old task metrics
    const now = performance.now();
    for (const [taskId, task] of this.tasks.entries()) {
      if (task.endTime && now - task.endTime > 3600000) {
        // 1 hour
        this.tasks.delete(taskId);
      }
    }
  }

  private adjustWorkerPool(): void {
    // Scale worker pool based on CPU usage
    // Implement worker recycling
    // Balance task distribution
  }

  private throttleNonCriticalTasks(): void {
    // Implement task prioritization
    // Delay non-critical operations
    // Implement rate limiting
  }

  getMetrics(taskId: string): PerformanceMetrics | null {
    return this.tasks.get(taskId)?.metrics || null;
  }

  getAverageMetrics(
    taskType: TaskMetrics['taskType']
  ): PerformanceMetrics | null {
    const relevantTasks = Array.from(this.tasks.values()).filter(
      task => task.taskType === taskType && task.metrics
    );

    if (relevantTasks.length === 0) return null;

    return {
      taskDuration: this.calculateAverage(relevantTasks, 'taskDuration'),
      memoryUsage: {
        heapUsed: this.calculateAverage(relevantTasks, 'memoryUsage.heapUsed'),
        heapTotal: this.calculateAverage(
          relevantTasks,
          'memoryUsage.heapTotal'
        ),
        external: this.calculateAverage(relevantTasks, 'memoryUsage.external'),
        arrayBuffers: this.calculateAverage(
          relevantTasks,
          'memoryUsage.arrayBuffers'
        ),
      },
      cpuUsage: this.calculateAverage(relevantTasks, 'cpuUsage'),
    };
  }

  private calculateAverage(tasks: TaskMetrics[], metric: string): number {
    const values = tasks
      .map(task => {
        const keys = metric.split('.');
        let value: any = task.metrics;
        for (const key of keys) {
          value = value?.[key];
        }
        return value;
      })
      .filter((value): value is number => typeof value === 'number');

    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }
}
