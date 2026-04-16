import { act, render } from '../utils/test-utils';
import { performance } from 'perf_hooks';
import { TestDataGenerator } from '../utils/testDataGenerator';
import { Progress } from '../../components/design-system/Progress';
;

interface StressTestMetrics {
  failurePoint: number;
  recoveryTime: number;
  errorRate: number;
  resourceUsage: {
    peakMemory: number;
    peakCpu: number;
    leakDetected: boolean;
  };
  performanceDegradation: {
    initialResponseTime: number;
    finalResponseTime: number;
    degradationRate: number;
  };
}

export class StressTestRunner {
  private initialMemory: number;
  private metrics: Partial<StressTestMetrics> = {};
  private startTime: number;

  async runStressTest(
    maxInstances: number,
    stepSize: number = 100,
    stepDuration: number = 1000
  ): Promise<StressTestMetrics> {
    this.startTime = performance.now();
    this.initialMemory = process.memoryUsage().heapUsed;
    
    try {
      // Test system limits
      const failurePoint = await this.findSystemLimits(maxInstances, stepSize);
      this.metrics.failurePoint = failurePoint;

      // Test recovery
      const recoveryTime = await this.testRecovery();
      this.metrics.recoveryTime = recoveryTime;

      // Test error handling
      const errorRate = await this.testErrorHandling();
      this.metrics.errorRate = errorRate;

      // Test resource exhaustion
      const resourceUsage = await this.monitorResourceUsage();
      this.metrics.resourceUsage = resourceUsage;

      // Test performance degradation
      const degradation = await this.measurePerformanceDegradation();
      this.metrics.performanceDegradation = degradation;

      return this.metrics as StressTestMetrics;
    } catch (error) {
      console.error('Stress test failed:', error);
      throw error;
    }
  }

  private async findSystemLimits(
    maxInstances: number,
    stepSize: number
  ): Promise<number> {
    const instances: Array<{ unmount: () => void }> = [];
    let currentCount = 0;

    try {
      while (currentCount < maxInstances) {
        const batchPromises = Array.from({ length: stepSize }).map(() => {
          return act(async () => {
            const testData = TestDataGenerator.generatePerformanceTestData(1)[0];
            const result = render(<Progress {...testData} />);
            instances.push(result);
          });
        });

        await Promise.all(batchPromises);
        currentCount += stepSize;

        // Check if system is still responsive
        const responseTime = await this.measureResponseTime();
        if (responseTime > 1000) { // 1 second threshold
          break;
        }
      }

      return currentCount;
    } finally {
      // Cleanup
      instances.forEach(instance => instance.unmount());
    }
  }

  private async testRecovery(): Promise<number> {
    const startTime = performance.now();
    const testData = TestDataGenerator.generatePerformanceTestData(1)[0];

    // Create memory pressure
    const instances: Array<{ unmount: () => void }> = [];
    for (let i = 0; i < 1000; i++) {
      const result = render(<Progress {...testData} />);
      instances.push(result);
    }

    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }

    // Cleanup
    instances.forEach(instance => instance.unmount());

    // Measure time until memory stabilizes
    let memoryStable = false;
    const initialMemory = process.memoryUsage().heapUsed;
    
    while (!memoryStable) {
      await this.delay(100);
      const currentMemory = process.memoryUsage().heapUsed;
      memoryStable = Math.abs(currentMemory - initialMemory) < 1024 * 1024; // 1MB threshold
    }

    return performance.now() - startTime;
  }

  private async testErrorHandling(): Promise<number> {
    let errorCount = 0;
    const totalAttempts = 100;

    for (let i = 0; i < totalAttempts; i++) {
      try {
        await act(async () => {
          const { unmount } = render(
            <Progress
              variant="linear"
              value={-1} // Invalid value
              label="Error Test"
            />
          );
          unmount();
        });
      } catch {
        errorCount++;
      }
    }

    return errorCount / totalAttempts;
  }

  private async monitorResourceUsage(): Promise<StressTestMetrics['resourceUsage']> {
    const measurements: Array<{ cpu: number; memory: number }> = [];
    const initialMemory = process.memoryUsage().heapUsed;
    
    // Monitor for 10 seconds
    const endTime = performance.now() + 10000;
    
    while (performance.now() < endTime) {
      const cpuUsage = process.cpuUsage();
      const memoryUsage = process.memoryUsage().heapUsed;
      
      measurements.push({
        cpu: (cpuUsage.user + cpuUsage.system) / 1000000,
        memory: memoryUsage / 1024 / 1024,
      });
      
      await this.delay(100);
    }

    const finalMemory = process.memoryUsage().heapUsed;
    
    return {
      peakMemory: Math.max(...measurements.map(m => m.memory)),
      peakCpu: Math.max(...measurements.map(m => m.cpu)),
      leakDetected: (finalMemory - initialMemory) > 10 * 1024 * 1024, // 10MB threshold
    };
  }

  private async measurePerformanceDegradation(): Promise<StressTestMetrics['performanceDegradation']> {
    const initialResponseTime = await this.measureResponseTime();
    
    // Create load
    const instances: Array<{ unmount: () => void }> = [];
    for (let i = 0; i < 500; i++) {
      const testData = TestDataGenerator.generatePerformanceTestData(1)[0];
      const result = render(<Progress {...testData} />);
      instances.push(result);
    }

    const finalResponseTime = await this.measureResponseTime();
    
    // Cleanup
    instances.forEach(instance => instance.unmount());

    return {
      initialResponseTime,
      finalResponseTime,
      degradationRate: (finalResponseTime - initialResponseTime) / initialResponseTime,
    };
  }

  private async measureResponseTime(): Promise<number> {
    const startTime = performance.now();
    const testData = TestDataGenerator.generatePerformanceTestData(1)[0];
    
    const { unmount } = render(<Progress {...testData} />);
    unmount();
    
    return performance.now() - startTime;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
} 