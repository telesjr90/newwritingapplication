import { EventEmitter } from 'events';
import { analysisLogger } from '../analysis/logging/AnalysisLogger';

export interface SystemMetrics {
  cpu: {
    usage: number;
    load: number[];
  };
  memory: {
    total: number;
    used: number;
    free: number;
    heapTotal: number;
    heapUsed: number;
  };
  process: {
    uptime: number;
    pid: number;
    threadCount: number;
  };
}

export interface ServiceHealth {
  service: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: Date;
  metrics: {
    responseTime: number;
    errorRate: number;
    successRate: number;
  };
  details?: any;
}

export interface AlertConfig {
  cpu: {
    maxUsage: number;
    maxLoad: number;
  };
  memory: {
    maxUsage: number;
    maxHeapUsage: number;
  };
  responseTime: {
    warning: number;
    critical: number;
  };
  errorRate: {
    warning: number;
    critical: number;
  };
}

class MonitoringService extends EventEmitter {
  private metrics: SystemMetrics;
  private serviceHealth: Map<string, ServiceHealth> = new Map();
  private alertConfig: AlertConfig;
  private checkInterval: NodeJS.Timeout | null = null;

  constructor(config: Partial<AlertConfig> = {}) {
    super();
    this.alertConfig = {
      cpu: {
        maxUsage: config.cpu?.maxUsage ?? 80,
        maxLoad: config.cpu?.maxLoad ?? 5,
      },
      memory: {
        maxUsage: config.memory?.maxUsage ?? 85,
        maxHeapUsage: config.memory?.maxHeapUsage ?? 80,
      },
      responseTime: {
        warning: config.responseTime?.warning ?? 1000,
        critical: config.responseTime?.critical ?? 5000,
      },
      errorRate: {
        warning: config.errorRate?.warning ?? 5,
        critical: config.errorRate?.critical ?? 10,
      },
    };

    this.metrics = {
      cpu: {
        usage: 0,
        load: [0, 0, 0],
      },
      memory: {
        total: 0,
        used: 0,
        free: 0,
        heapTotal: 0,
        heapUsed: 0,
      },
      process: {
        uptime: 0,
        pid: process.pid,
        threadCount: 0,
      },
    };

    this.initializeMonitoring();
  }

  private initializeMonitoring(): void {
    // Start periodic monitoring
    this.checkInterval = setInterval(() => {
      this.collectMetrics();
      this.checkHealth();
    }, 60000); // Check every minute

    // Monitor uncaught exceptions
    process.on('uncaughtException', error => {
      this.handleUncaughtException(error);
    });

    // Monitor unhandled rejections
    process.on('unhandledRejection', reason => {
      this.handleUnhandledRejection(reason);
    });
  }

  private async collectMetrics(): Promise<void> {
    try {
      // Collect CPU metrics
      const cpuUsage = process.cpuUsage();
      const totalCPUTime = cpuUsage.user + cpuUsage.system;
      this.metrics.cpu.usage = (totalCPUTime / process.uptime()) * 100;

      // Collect memory metrics
      const memoryUsage = process.memoryUsage();
      this.metrics.memory = {
        total: memoryUsage.rss,
        used: memoryUsage.heapUsed,
        free: memoryUsage.heapTotal - memoryUsage.heapUsed,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
      };

      // Collect process metrics
      this.metrics.process = {
        uptime: process.uptime(),
        pid: process.pid,
        threadCount: process.getActiveResourceHandle?.()?.length ?? 0,
      };

      this.emit('metrics_updated', this.metrics);
      analysisLogger.debug('Monitoring', 'Metrics collected', this.metrics);
    } catch (error) {
      analysisLogger.error('Monitoring', error as Error);
    }
  }

  private checkHealth(): void {
    try {
      // Check CPU health
      if (this.metrics.cpu.usage > this.alertConfig.cpu.maxUsage) {
        this.emitAlert('cpu_high_usage', {
          current: this.metrics.cpu.usage,
          threshold: this.alertConfig.cpu.maxUsage,
        });
      }

      // Check memory health
      const memoryUsagePercent = (this.metrics.memory.used / this.metrics.memory.total) * 100;
      if (memoryUsagePercent > this.alertConfig.memory.maxUsage) {
        this.emitAlert('memory_high_usage', {
          current: memoryUsagePercent,
          threshold: this.alertConfig.memory.maxUsage,
        });
      }

      // Check service health
      this.serviceHealth.forEach((health, service) => {
        if (health.metrics.errorRate > this.alertConfig.errorRate.critical) {
          this.emitAlert('service_error_rate', {
            service,
            current: health.metrics.errorRate,
            threshold: this.alertConfig.errorRate.critical,
          });
        }
      });

      this.emit('health_checked', {
        timestamp: new Date(),
        services: Array.from(this.serviceHealth.values()),
      });
    } catch (error) {
      analysisLogger.error('Monitoring', error as Error);
    }
  }

  private emitAlert(type: string, data: any): void {
    const alert = {
      type,
      timestamp: new Date(),
      data,
    };

    this.emit('alert', alert);
    analysisLogger.warn('Monitoring', `Alert: ${type}`, data);
  }

  private handleUncaughtException(error: Error): void {
    analysisLogger.error('Monitoring', error, { type: 'uncaught_exception' });
    this.emitAlert('uncaught_exception', {
      error: error.message,
      stack: error.stack,
    });
  }

  private handleUnhandledRejection(reason: any): void {
    analysisLogger.error('Monitoring', reason as Error, { type: 'unhandled_rejection' });
    this.emitAlert('unhandled_rejection', {
      reason: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  }

  updateServiceHealth(service: string, health: Partial<ServiceHealth>): void {
    const currentHealth = this.serviceHealth.get(service) ?? {
      service,
      status: 'healthy',
      lastCheck: new Date(),
      metrics: {
        responseTime: 0,
        errorRate: 0,
        successRate: 100,
      },
    };

    this.serviceHealth.set(service, {
      ...currentHealth,
      ...health,
      lastCheck: new Date(),
    });

    this.emit('service_health_updated', {
      service,
      health: this.serviceHealth.get(service),
    });
  }

  getMetrics(): SystemMetrics {
    return { ...this.metrics };
  }

  getServiceHealth(service: string): ServiceHealth | undefined {
    return this.serviceHealth.get(service);
  }

  getAllServiceHealth(): ServiceHealth[] {
    return Array.from(this.serviceHealth.values());
  }

  updateAlertConfig(config: Partial<AlertConfig>): void {
    this.alertConfig = {
      ...this.alertConfig,
      ...config,
    };
  }

  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

export const monitoringService = new MonitoringService();
export default MonitoringService;
