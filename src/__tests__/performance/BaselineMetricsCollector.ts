import { PerformanceMetrics } from './types';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';

interface BaselineData {
  timestamp: number;
  environment: {
    nodeVersion: string;
    platform: string;
    cpuCores: number;
    totalMemory: number;
  };
  metrics: {
    [key: string]: {
      baseline: PerformanceMetrics;
      history: PerformanceMetrics[];
      threshold: PerformanceMetrics;
    };
  };
}

export class BaselineMetricsCollector {
  private readonly baselinePath: string;
  private baselineData: BaselineData;

  constructor(baselinePath = join(process.cwd(), 'performance-baselines.json')) {
    this.baselinePath = baselinePath;
    this.baselineData = this.loadBaseline();
  }

  async collectBaselineMetrics(
    testName: string,
    currentMetrics: PerformanceMetrics
  ): Promise<void> {
    const existingBaseline = this.baselineData.metrics[testName];

    if (!existingBaseline) {
      // First run - establish baseline
      this.baselineData.metrics[testName] = {
        baseline: currentMetrics,
        history: [currentMetrics],
        threshold: this.calculateInitialThreshold(currentMetrics)
      };
    } else {
      // Update existing baseline
      existingBaseline.history.push(currentMetrics);
      existingBaseline.baseline = this.calculateNewBaseline(
        existingBaseline.baseline,
        currentMetrics,
        existingBaseline.history.length
      );
      existingBaseline.threshold = this.updateThresholds(
        existingBaseline.baseline,
        existingBaseline.history
      );
    }

    await this.saveBaseline();
  }

  getBaseline(testName: string): {
    baseline: PerformanceMetrics;
    threshold: PerformanceMetrics;
  } | null {
    const testData = this.baselineData.metrics[testName];
    return testData ? {
      baseline: testData.baseline,
      threshold: testData.threshold
    } : null;
  }

  async analyzePerformanceTrend(
    testName: string,
    currentMetrics: PerformanceMetrics
  ): Promise<{
    status: 'improved' | 'degraded' | 'stable';
    details: string[];
  }> {
    const baseline = this.getBaseline(testName);
    if (!baseline) return { status: 'stable', details: ['No baseline data available'] };

    const details: string[] = [];
    let degradationCount = 0;
    let improvementCount = 0;

    // Compare each metric
    Object.keys(currentMetrics).forEach(metric => {
      const current = currentMetrics[metric as keyof PerformanceMetrics];
      const base = baseline.baseline[metric as keyof PerformanceMetrics];
      const threshold = baseline.threshold[metric as keyof PerformanceMetrics];

      const percentChange = ((current - base) / base) * 100;
      
      if (metric === 'throughput') {
        if (current < base - threshold) {
          degradationCount++;
          details.push(`${metric}: degraded by ${Math.abs(percentChange).toFixed(2)}%`);
        } else if (current > base + threshold) {
          improvementCount++;
          details.push(`${metric}: improved by ${percentChange.toFixed(2)}%`);
        }
      } else {
        if (current > base + threshold) {
          degradationCount++;
          details.push(`${metric}: degraded by ${percentChange.toFixed(2)}%`);
        } else if (current < base - threshold) {
          improvementCount++;
          details.push(`${metric}: improved by ${Math.abs(percentChange).toFixed(2)}%`);
        }
      }
    });

    // Determine overall status
    let status: 'improved' | 'degraded' | 'stable' = 'stable';
    if (degradationCount > improvementCount) status = 'degraded';
    else if (improvementCount > degradationCount) status = 'improved';

    return { status, details };
  }

  private loadBaseline(): BaselineData {
    if (existsSync(this.baselinePath)) {
      try {
        return JSON.parse(readFileSync(this.baselinePath, 'utf8'));
      } catch (error) {
        console.warn('Error loading baseline data, creating new baseline');
      }
    }

    return {
      timestamp: Date.now(),
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        cpuCores: require('os').cpus().length,
        totalMemory: require('os').totalmem()
      },
      metrics: {}
    };
  }

  private async saveBaseline(): Promise<void> {
    try {
      writeFileSync(
        this.baselinePath,
        JSON.stringify(this.baselineData, null, 2)
      );
    } catch (error) {
      console.error('Error saving baseline data:', error);
    }
  }

  private calculateInitialThreshold(metrics: PerformanceMetrics): PerformanceMetrics {
    return {
      executionTime: metrics.executionTime * 0.2, // 20% variance allowed
      memoryUsage: metrics.memoryUsage * 0.15,
      cpuUsage: metrics.cpuUsage * 0.15,
      throughput: metrics.throughput * 0.2,
      latency: metrics.latency * 0.2
    };
  }

  private calculateNewBaseline(
    oldBaseline: PerformanceMetrics,
    newMetrics: PerformanceMetrics,
    totalRuns: number
  ): PerformanceMetrics {
    const weight = 1 / totalRuns;
    return {
      executionTime: oldBaseline.executionTime * (1 - weight) + newMetrics.executionTime * weight,
      memoryUsage: oldBaseline.memoryUsage * (1 - weight) + newMetrics.memoryUsage * weight,
      cpuUsage: oldBaseline.cpuUsage * (1 - weight) + newMetrics.cpuUsage * weight,
      throughput: oldBaseline.throughput * (1 - weight) + newMetrics.throughput * weight,
      latency: oldBaseline.latency * (1 - weight) + newMetrics.latency * weight
    };
  }

  private updateThresholds(
    baseline: PerformanceMetrics,
    history: PerformanceMetrics[]
  ): PerformanceMetrics {
    // Calculate standard deviation for each metric
    const stdDevs = this.calculateStandardDeviations(baseline, history);
    
    return {
      executionTime: stdDevs.executionTime * 2, // 2 standard deviations
      memoryUsage: stdDevs.memoryUsage * 2,
      cpuUsage: stdDevs.cpuUsage * 2,
      throughput: stdDevs.throughput * 2,
      latency: stdDevs.latency * 2
    };
  }

  private calculateStandardDeviations(
    baseline: PerformanceMetrics,
    history: PerformanceMetrics[]
  ): PerformanceMetrics {
    const deviations = history.map(metrics => ({
      executionTime: Math.pow(metrics.executionTime - baseline.executionTime, 2),
      memoryUsage: Math.pow(metrics.memoryUsage - baseline.memoryUsage, 2),
      cpuUsage: Math.pow(metrics.cpuUsage - baseline.cpuUsage, 2),
      throughput: Math.pow(metrics.throughput - baseline.throughput, 2),
      latency: Math.pow(metrics.latency - baseline.latency, 2)
    }));

    const sumDeviations = deviations.reduce((sum, dev) => ({
      executionTime: sum.executionTime + dev.executionTime,
      memoryUsage: sum.memoryUsage + dev.memoryUsage,
      cpuUsage: sum.cpuUsage + dev.cpuUsage,
      throughput: sum.throughput + dev.throughput,
      latency: sum.latency + dev.latency
    }));

    const n = history.length;
    return {
      executionTime: Math.sqrt(sumDeviations.executionTime / n),
      memoryUsage: Math.sqrt(sumDeviations.memoryUsage / n),
      cpuUsage: Math.sqrt(sumDeviations.cpuUsage / n),
      throughput: Math.sqrt(sumDeviations.throughput / n),
      latency: Math.sqrt(sumDeviations.latency / n)
    };
  }
} 