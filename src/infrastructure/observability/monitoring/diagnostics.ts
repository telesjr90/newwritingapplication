import { app } from 'electron';
import { promises as fs } from 'fs';
import os from 'os';
import { join } from 'path';
import { DiskMetrics, PerformanceMetrics, SystemInfo } from '../types';

class Diagnostics {
  private metricsPath: string;
  private metricsInterval: NodeJS.Timer | null = null;
  private static instance: Diagnostics;

  private constructor() {
    this.metricsPath = join(app.getPath('userData'), 'diagnostics');
  }

  public static getInstance(): Diagnostics {
    if (!Diagnostics.instance) {
      Diagnostics.instance = new Diagnostics();
    }
    return Diagnostics.instance;
  }

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.metricsPath, { recursive: true });
      console.info('Diagnostics system initialized');
    } catch (error) {
      console.error('Failed to initialize diagnostics:', error);
      throw error;
    }
  }

  async getSystemInfo(): Promise<SystemInfo> {
    const cpus = os.cpus();
    const systemInfo: SystemInfo = {
      platform: process.platform,
      arch: process.arch,
      version: os.release(),
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
      },
      cpu: {
        model: cpus[0].model,
        cores: cpus.length,
        speed: cpus[0].speed,
      },
      app: {
        version: app.getVersion(),
        electronVersion: process.versions.electron,
        nodeVersion: process.versions.node,
        chromeVersion: process.versions.chrome,
      },
    };

    return systemInfo;
  }

  async collectMetrics(): Promise<PerformanceMetrics> {
    const metrics: PerformanceMetrics = {
      timestamp: Date.now(),
      memory: {
        ...process.memoryUsage(),
      },
      cpu: {
        system: process.cpuUsage().system,
        process: process.cpuUsage().user,
        user: os.loadavg()[0],
      },
      disk: {
        read: 0, // TODO: Implement disk metrics
        write: 0,
      },
    };

    return metrics;
  }

  startMetricsCollection(intervalMs: number = 60000): void {
    if (this.metricsInterval) {
      return;
    }

    this.metricsInterval = setInterval(async () => {
      try {
        const metrics = await this.collectMetrics();
        await this.saveMetrics(metrics);
      } catch (error) {
        console.error('Failed to collect metrics:', error);
      }
    }, intervalMs);

    console.info('Started metrics collection');
  }

  stopMetricsCollection(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
      console.info('Stopped metrics collection');
    }
  }

  private async saveMetrics(metrics: PerformanceMetrics): Promise<void> {
    const date = new Date();
    const fileName = `metrics_${date.getFullYear()}-${
      date.getMonth() + 1
    }-${date.getDate()}.json`;
    const filePath = join(this.metricsPath, fileName);

    try {
      let existingMetrics: PerformanceMetrics[] = [];
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        existingMetrics = JSON.parse(content);
      } catch {
        // File doesn't exist yet, start with empty array
      }

      existingMetrics.push(metrics);

      // Keep only last 24 hours of metrics
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
      existingMetrics = existingMetrics.filter(m => m.timestamp > oneDayAgo);

      await fs.writeFile(filePath, JSON.stringify(existingMetrics, null, 2));
    } catch (error) {
      console.error('Failed to save metrics:', error);
      throw error;
    }
  }

  async getMetrics(hours: number = 24): Promise<PerformanceMetrics[]> {
    const date = new Date();
    const fileName = `metrics_${date.getFullYear()}-${
      date.getMonth() + 1
    }-${date.getDate()}.json`;
    const filePath = join(this.metricsPath, fileName);

    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const metrics: PerformanceMetrics[] = JSON.parse(content);
      const cutoff = Date.now() - hours * 60 * 60 * 1000;
      return metrics.filter(m => m.timestamp > cutoff);
    } catch (error) {
      console.error('Failed to read metrics:', error);
      return [];
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const metrics = await this.collectMetrics();
      const systemInfo = await this.getSystemInfo();

      // Check memory usage
      const memoryUsagePercent =
        (metrics.memory.heapUsed / metrics.memory.heapTotal) * 100;
      if (memoryUsagePercent > 90) {
        console.warn(
          'High memory usage detected:',
          memoryUsagePercent.toFixed(2) + '%'
        );
      }

      // Check CPU usage
      if (metrics.cpu.system > 90) {
        console.warn(
          'High CPU usage detected:',
          metrics.cpu.system.toFixed(2) + '%'
        );
      }

      // Check disk space
      const diskMetrics = await getDiskMetrics();
      if (diskMetrics.usagePercent > 90) {
        console.warn(
          'Low disk space detected:',
          diskMetrics.usagePercent.toFixed(2) + '%'
        );
      }

      // Check if disk space is critically low
      if (diskMetrics.free < 1024 * 1024 * 100) {
        // Less than 100MB free
        console.error(
          'Critical: Extremely low disk space:',
          (diskMetrics.free / (1024 * 1024)).toFixed(2) + 'MB'
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

async function getDiskMetrics(path: string = '.'): Promise<DiskMetrics> {
  try {
    const stats = await fs.statfs(path);
    const total = stats.blocks * stats.bsize;
    const free = stats.bfree * stats.bsize;
    const used = total - free;
    const usagePercent = (used / total) * 100;

    return {
      free,
      total,
      used,
      usagePercent,
    };
  } catch (error) {
    console.error('Error getting disk metrics:', error);
    return {
      free: 0,
      total: 0,
      used: 0,
      usagePercent: 0,
    };
  }
}

export const diagnostics = Diagnostics.getInstance();
