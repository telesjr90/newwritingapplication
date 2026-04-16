import { metrics } from '../metrics';
import { PerformanceMonitor } from './PerformanceMonitor';

interface WorkerStats {
  activeJobs: number;
  completedJobs: number;
  failedJobs: number;
  averageJobDuration: number;
}

export class LoadBalancer extends PerformanceMonitor {
  private workers: Map<string, WorkerStats> = new Map();
  private jobDurations: Map<string, number[]> = new Map();

  constructor() {
    super('load_balancer');
  }

  registerWorker(workerId: string) {
    this.workers.set(workerId, {
      activeJobs: 0,
      completedJobs: 0,
      failedJobs: 0,
      averageJobDuration: 0,
    });
    this.jobDurations.set(workerId, []);
  }

  startJob(workerId: string) {
    const stats = this.workers.get(workerId);
    if (stats) {
      stats.activeJobs++;
      this.recordWorkerStats(workerId, stats);
    }
  }

  completeJob(workerId: string, duration: number, success: boolean = true) {
    const stats = this.workers.get(workerId);
    if (!stats) return;

    stats.activeJobs--;
    if (success) {
      stats.completedJobs++;
      const durations = this.jobDurations.get(workerId) || [];
      durations.push(duration);
      stats.averageJobDuration =
        durations.reduce((a, b) => a + b, 0) / durations.length;
    } else {
      stats.failedJobs++;
    }

    this.recordWorkerStats(workerId, stats);
  }

  getWorkerStats(workerId: string): WorkerStats | undefined {
    return this.workers.get(workerId);
  }

  private recordWorkerStats(workerId: string, stats: WorkerStats) {
    const labels = { worker: workerId };

    metrics.recordMetric('worker_active_jobs', stats.activeJobs, labels);
    metrics.recordMetric('worker_completed_jobs', stats.completedJobs, labels);
    metrics.recordMetric('worker_failed_jobs', stats.failedJobs, labels);
    metrics.recordMetric(
      'worker_avg_job_duration',
      stats.averageJobDuration,
      labels
    );
  }
}
