import { EventEmitter } from 'events';
import { MetricsSnapshot } from '@/services/processing/metrics/RealTimeMetrics';

export interface MetricsAnalysis {
  performance: PerformanceAnalysis;
  progress: ProgressAnalysis;
  predictions: MetricsPredictions;
  alerts: MetricsAlert[];
}

export interface PerformanceAnalysis {
  averageProcessingTime: number;
  peakProcessingTime: number;
  averageThroughput: number;
  peakThroughput: number;
  averageLatency: number;
  averageQueueSize: number;
  efficiency: number;
}

export interface ProgressAnalysis {
  completionRate: number;
  failureRate: number;
  estimatedTimeRemaining: number;
  taskTrend: 'increasing' | 'stable' | 'decreasing';
}

export interface MetricsPredictions {
  estimatedCompletion: number;
  predictedMemoryUsage: number;
  predictedThroughput: number;
  predictedBottlenecks: string[];
}

export interface MetricsAlert {
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: number;
  metric: string;
  threshold: number;
  value: number;
}

export class MetricsProcessor extends EventEmitter {
  private readonly performanceThresholds = {
    highLatency: 1000, // ms
    lowThroughput: 10, // tasks per second
    highMemoryUsage: 0.9, // 90% of heap
    highQueueSize: 1000,
  };

  constructor() {
    super();
  }

  public processMetrics(snapshots: MetricsSnapshot[]): MetricsAnalysis {
    if (!snapshots.length) {
      throw new Error('No metrics snapshots provided');
    }

    const performance = this.analyzePerformance(snapshots);
    const progress = this.analyzeProgress(snapshots);
    const predictions = this.generatePredictions(snapshots);
    const alerts = this.generateAlerts(snapshots, performance, progress);

    return {
      performance,
      progress,
      predictions,
      alerts,
    };
  }

  private analyzePerformance(
    snapshots: MetricsSnapshot[]
  ): PerformanceAnalysis {
    const processingTimes = snapshots.map(s => s.performance.processingTime);
    const throughputs = snapshots.map(s => s.performance.throughput);
    const latencies = snapshots.map(s => s.performance.latency);
    const queueSizes = snapshots.map(s => s.performance.queueSize);

    const averageProcessingTime = this.calculateAverage(processingTimes);
    const peakProcessingTime = Math.max(...processingTimes);
    const averageThroughput = this.calculateAverage(throughputs);
    const peakThroughput = Math.max(...throughputs);
    const averageLatency = this.calculateAverage(latencies);
    const averageQueueSize = this.calculateAverage(queueSizes);

    // Calculate efficiency as a ratio of throughput to resource usage
    const efficiency = this.calculateEfficiency(snapshots);

    return {
      averageProcessingTime,
      peakProcessingTime,
      averageThroughput,
      peakThroughput,
      averageLatency,
      averageQueueSize,
      efficiency,
    };
  }

  private analyzeProgress(snapshots: MetricsSnapshot[]): ProgressAnalysis {
    const latest = snapshots[snapshots.length - 1];
    const completionRate = this.calculateCompletionRate(snapshots);
    const failureRate = this.calculateFailureRate(snapshots);
    const estimatedTimeRemaining = this.estimateTimeRemaining(snapshots);
    const taskTrend = this.analyzeTaskTrend(snapshots);

    return {
      completionRate,
      failureRate,
      estimatedTimeRemaining,
      taskTrend,
    };
  }

  private generatePredictions(
    snapshots: MetricsSnapshot[]
  ): MetricsPredictions {
    return {
      estimatedCompletion: this.predictCompletionTime(snapshots),
      predictedMemoryUsage: this.predictMemoryUsage(snapshots),
      predictedThroughput: this.predictThroughput(snapshots),
      predictedBottlenecks: this.identifyPotentialBottlenecks(snapshots),
    };
  }

  private generateAlerts(
    snapshots: MetricsSnapshot[],
    performance: PerformanceAnalysis,
    progress: ProgressAnalysis
  ): MetricsAlert[] {
    const alerts: MetricsAlert[] = [];
    const latest = snapshots[snapshots.length - 1];

    // Check for performance issues
    if (performance.averageLatency > this.performanceThresholds.highLatency) {
      alerts.push({
        type: 'warning',
        message: 'High latency detected',
        timestamp: Date.now(),
        metric: 'latency',
        threshold: this.performanceThresholds.highLatency,
        value: performance.averageLatency,
      });
    }

    if (
      performance.averageThroughput < this.performanceThresholds.lowThroughput
    ) {
      alerts.push({
        type: 'warning',
        message: 'Low throughput detected',
        timestamp: Date.now(),
        metric: 'throughput',
        threshold: this.performanceThresholds.lowThroughput,
        value: performance.averageThroughput,
      });
    }

    // Check for memory issues
    const memoryUsageRatio =
      latest.memoryUsage.heapUsed / latest.memoryUsage.heapTotal;
    if (memoryUsageRatio > this.performanceThresholds.highMemoryUsage) {
      alerts.push({
        type: 'error',
        message: 'High memory usage detected',
        timestamp: Date.now(),
        metric: 'memory',
        threshold: this.performanceThresholds.highMemoryUsage,
        value: memoryUsageRatio,
      });
    }

    // Check queue size
    if (
      latest.performance.queueSize > this.performanceThresholds.highQueueSize
    ) {
      alerts.push({
        type: 'warning',
        message: 'Large queue size detected',
        timestamp: Date.now(),
        metric: 'queueSize',
        threshold: this.performanceThresholds.highQueueSize,
        value: latest.performance.queueSize,
      });
    }

    return alerts;
  }

  private calculateAverage(values: number[]): number {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  private calculateEfficiency(snapshots: MetricsSnapshot[]): number {
    const latest = snapshots[snapshots.length - 1];
    const throughput = latest.performance.throughput;
    const memoryUsage =
      latest.memoryUsage.heapUsed / latest.memoryUsage.heapTotal;

    // Higher throughput and lower memory usage = better efficiency
    return throughput / (memoryUsage * 100);
  }

  private calculateCompletionRate(snapshots: MetricsSnapshot[]): number {
    if (snapshots.length < 2) {return 0;}

    const timeSpan =
      snapshots[snapshots.length - 1].timestamp - snapshots[0].timestamp;
    const completedTasks =
      snapshots[snapshots.length - 1].progress.completedTasks -
      snapshots[0].progress.completedTasks;

    return (completedTasks / timeSpan) * 1000; // tasks per second
  }

  private calculateFailureRate(snapshots: MetricsSnapshot[]): number {
    if (snapshots.length < 2) {return 0;}

    const latest = snapshots[snapshots.length - 1];
    const totalAttempted =
      latest.progress.completedTasks + latest.progress.failedTasks;

    return totalAttempted === 0
      ? 0
      : (latest.progress.failedTasks / totalAttempted) * 100;
  }

  private estimateTimeRemaining(snapshots: MetricsSnapshot[]): number {
    const latest = snapshots[snapshots.length - 1];
    const completionRate = this.calculateCompletionRate(snapshots);

    if (completionRate <= 0) {return Infinity;}

    const remainingTasks =
      latest.progress.totalTasks - latest.progress.completedTasks;
    return (remainingTasks / completionRate) * 1000; // milliseconds
  }

  private analyzeTaskTrend(
    snapshots: MetricsSnapshot[]
  ): 'increasing' | 'stable' | 'decreasing' {
    if (snapshots.length < 3) {return 'stable';}

    const recentRates = this.calculateRecentCompletionRates(snapshots);
    const trend = this.calculateTrendSlope(recentRates);

    if (trend > 0.1) {return 'increasing';}
    if (trend < -0.1) {return 'decreasing';}
    return 'stable';
  }

  private calculateRecentCompletionRates(
    snapshots: MetricsSnapshot[]
  ): number[] {
    const rates: number[] = [];
    for (let i = 1; i < snapshots.length; i++) {
      const timeSpan = snapshots[i].timestamp - snapshots[i - 1].timestamp;
      const completedDiff =
        snapshots[i].progress.completedTasks -
        snapshots[i - 1].progress.completedTasks;
      rates.push((completedDiff / timeSpan) * 1000);
    }
    return rates;
  }

  private calculateTrendSlope(values: number[]): number {
    if (values.length < 2) {return 0;}

    const xMean = (values.length - 1) / 2;
    const yMean = this.calculateAverage(values);

    let numerator = 0;
    let denominator = 0;

    values.forEach((y, x) => {
      numerator += (x - xMean) * (y - yMean);
      denominator += Math.pow(x - xMean, 2);
    });

    return denominator === 0 ? 0 : numerator / denominator;
  }

  private predictCompletionTime(snapshots: MetricsSnapshot[]): number {
    const timeRemaining = this.estimateTimeRemaining(snapshots);
    return Date.now() + timeRemaining;
  }

  private predictMemoryUsage(snapshots: MetricsSnapshot[]): number {
    const memoryTrend = snapshots.map(
      s => s.memoryUsage.heapUsed / s.memoryUsage.heapTotal
    );
    const trend = this.calculateTrendSlope(memoryTrend);
    const latest = memoryTrend[memoryTrend.length - 1];

    return Math.min(1, latest + trend * 10); // Predict 10 intervals ahead
  }

  private predictThroughput(snapshots: MetricsSnapshot[]): number {
    const throughputs = snapshots.map(s => s.performance.throughput);
    const trend = this.calculateTrendSlope(throughputs);
    const latest = throughputs[throughputs.length - 1];

    return Math.max(0, latest + trend * 10); // Predict 10 intervals ahead
  }

  private identifyPotentialBottlenecks(snapshots: MetricsSnapshot[]): string[] {
    const bottlenecks: string[] = [];
    const latest = snapshots[snapshots.length - 1];

    // Memory pressure
    if (this.predictMemoryUsage(snapshots) > 0.9) {
      bottlenecks.push('Memory usage approaching capacity');
    }

    // Queue congestion
    if (
      latest.performance.queueSize > this.performanceThresholds.highQueueSize
    ) {
      bottlenecks.push('Task queue congestion');
    }

    // Processing slowdown
    if (
      this.calculateTrendSlope(
        snapshots.map(s => s.performance.processingTime)
      ) > 0
    ) {
      bottlenecks.push('Processing time increasing');
    }

    return bottlenecks;
  }
}
