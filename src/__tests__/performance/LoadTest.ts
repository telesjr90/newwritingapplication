import { act, render } from '../utils/test-utils';
import { performance } from 'perf_hooks';
import { TestDataGenerator } from '../utils/testDataGenerator';
import { Progress } from '../../components/design-system/Progress';
;

interface LoadTestMetrics {
  responseTime: number;
  errorRate: number;
  throughput: number;
  resourceUtilization: {
    cpu: number;
    memory: number;
    network: number;
  };
}

export class LoadTestRunner {
  private metrics: LoadTestMetrics[] = [];
  private startTime: number = 0;
  private errorCount: number = 0;
  private requestCount: number = 0;

  async runLoadTest(
    concurrentUsers: number,
    duration: number,
    rampUpPeriod: number = 0
  ): Promise<LoadTestMetrics[]> {
    this.startTime = performance.now();
    const userSessions: Promise<void>[] = [];

    // Ramp up users gradually if specified
    const userDelay = rampUpPeriod > 0 ? rampUpPeriod / concurrentUsers : 0;

    for (let i = 0; i < concurrentUsers; i++) {
      const delay = userDelay * i;
      userSessions.push(
        this.delay(delay).then(() => this.simulateUserSession(duration))
      );
    }

    await Promise.all(userSessions);
    return this.metrics;
  }

  private async simulateUserSession(duration: number): Promise<void> {
    const sessionEndTime = performance.now() + duration;
    const testData = TestDataGenerator.generatePerformanceTestData(1)[0];

    while (performance.now() < sessionEndTime) {
      try {
        const startTime = performance.now();
        
        await act(async () => {
          const { rerender, unmount } = render(
            <Progress {...testData} />
          );

          // Simulate user interactions
          for (let i = 0; i <= 100; i += 10) {
            rerender(<Progress {...testData} value={i} />);
            await this.delay(50); // Simulate realistic update interval
          }

          unmount();
        });

        this.recordMetrics(startTime);
        this.requestCount++;
      } catch (error) {
        this.errorCount++;
      }

      await this.delay(100); // Prevent overwhelming the system
    }
  }

  private recordMetrics(startTime: number): void {
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    
    const metrics: LoadTestMetrics = {
      responseTime,
      errorRate: this.errorCount / this.requestCount,
      throughput: this.requestCount / ((endTime - this.startTime) / 1000),
      resourceUtilization: this.measureResourceUtilization(),
    };

    this.metrics.push(metrics);
  }

  private measureResourceUtilization(): LoadTestMetrics['resourceUtilization'] {
    const processStats = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    return {
      cpu: (cpuUsage.user + cpuUsage.system) / 1000000, // Convert to seconds
      memory: processStats.heapUsed / 1024 / 1024, // Convert to MB
      network: 0, // Would require additional instrumentation
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
} 