import os from 'os';
import { createLogger } from '../utils/logger';

interface SystemResources {
  cpuUsage: number;
  memoryUsage: number;
  totalMemory: number;
  freeMemory: number;
  uptime: number;
}

export class ResourceManager {
  private logger = createLogger('resource-manager');
  private lastCPUUsage: { user: number; system: number };
  private readonly updateInterval = 1000; // 1 second
  private resources: SystemResources;

  constructor() {
    this.lastCPUUsage = process.cpuUsage();
    this.resources = this.getInitialResources();
    this.startMonitoring();
  }

  private getInitialResources(): SystemResources {
    return {
      cpuUsage: 0,
      memoryUsage: 0,
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptime: os.uptime()
    };
  }

  private startMonitoring(): void {
    setInterval(() => {
      this.updateResourceMetrics();
    }, this.updateInterval);
  }

  private async updateResourceMetrics(): Promise<void> {
    try {
      const cpuUsage = await this.calculateCPUUsage();
      const memInfo = this.getMemoryInfo();

      this.resources = {
        cpuUsage,
        ...memInfo,
        uptime: os.uptime()
      };

      this.logger.debug('Resource metrics updated', this.resources);
    } catch (error) {
      this.logger.error('Failed to update resource metrics', { error });
    }
  }

  private async calculateCPUUsage(): Promise<number> {
    const currentUsage = process.cpuUsage(this.lastCPUUsage);
    this.lastCPUUsage = process.cpuUsage();

    const totalUsage = (currentUsage.user + currentUsage.system) / 1000000; // Convert to seconds
    return (totalUsage * 100) / (os.cpus().length * this.updateInterval / 1000);
  }

  private getMemoryInfo() {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryUsage = (usedMemory / totalMemory) * 100;

    return {
      memoryUsage,
      totalMemory,
      freeMemory
    };
  }

  async checkResources(requirements: {
    minFreeMem?: number;
    maxCpuUsage?: number;
  }): Promise<boolean> {
    try {
      await this.updateResourceMetrics();

      if (requirements.minFreeMem && this.resources.freeMemory < requirements.minFreeMem) {
        this.logger.warn('Insufficient free memory', {
          required: requirements.minFreeMem,
          available: this.resources.freeMemory
        });
        return false;
      }

      if (requirements.maxCpuUsage && this.resources.cpuUsage > requirements.maxCpuUsage) {
        this.logger.warn('CPU usage too high', {
          maximum: requirements.maxCpuUsage,
          current: this.resources.cpuUsage
        });
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error('Failed to check resources', { error });
      return false;
    }
  }

  getResourceMetrics(): SystemResources {
    return { ...this.resources };
  }

  async cleanup(): Promise<void> {
    try {
      // Perform any necessary cleanup
      this.logger.info('Resource manager cleaned up successfully');
    } catch (error) {
      this.logger.error('Failed to cleanup resource manager', { error });
      throw error;
    }
  }
} 