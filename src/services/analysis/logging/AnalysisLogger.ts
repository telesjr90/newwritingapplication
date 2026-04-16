import { EventEmitter } from 'events';

export interface LogConfig {
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  enablePerformanceLogging: boolean;
  enableErrorTracking: boolean;
  maxLogSize: number;
  rotationInterval: number;
}

export interface LogEntry {
  timestamp: string;
  level: string;
  component: string;
  message: string;
  data?: any;
  error?: Error;
  performance?: {
    duration: number;
    memory: number;
  };
}

export interface ErrorReport {
  error: Error;
  component: string;
  timestamp: string;
  context: {
    input?: any;
    state?: any;
    stack?: string;
  };
}

export interface PerformanceMetrics {
  component: string;
  operation: string;
  startTime: number;
  endTime: number;
  duration: number;
  memory: {
    before: number;
    after: number;
    diff: number;
  };
}

class AnalysisLogger extends EventEmitter {
  private config: LogConfig;
  private logs: LogEntry[] = [];
  private errors: ErrorReport[] = [];
  private metrics: PerformanceMetrics[] = [];
  private performanceMarkers: Map<string, number> = new Map();

  constructor(config: Partial<LogConfig> = {}) {
    super();
    this.config = {
      logLevel: config.logLevel ?? 'info',
      enablePerformanceLogging: config.enablePerformanceLogging ?? true,
      enableErrorTracking: config.enableErrorTracking ?? true,
      maxLogSize: config.maxLogSize ?? 1000,
      rotationInterval: config.rotationInterval ?? 24 * 60 * 60 * 1000, // 24 hours
    };

    this.setupLogRotation();
  }

  private setupLogRotation(): void {
    setInterval(() => {
      this.rotateLogs();
    }, this.config.rotationInterval);
  }

  private rotateLogs(): void {
    const now = new Date().toISOString();
    const oldLogs = [...this.logs];
    this.logs = [];
    this.emit('logs_rotated', { timestamp: now, logs: oldLogs });
  }

  log(level: LogConfig['logLevel'], component: string, message: string, data?: any): void {
    if (this.shouldLog(level)) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        component,
        message,
        data,
      };

      this.logs.push(entry);
      this.emit('log', entry);

      if (this.logs.length > this.config.maxLogSize) {
        this.logs.shift();
      }
    }
  }

  private shouldLog(level: LogConfig['logLevel']): boolean {
    const levels: Record<LogConfig['logLevel'], number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    return levels[level] >= levels[this.config.logLevel];
  }

  error(component: string, error: Error, context?: any): void {
    if (this.config.enableErrorTracking) {
      const report: ErrorReport = {
        error,
        component,
        timestamp: new Date().toISOString(),
        context: {
          ...context,
          stack: error.stack,
        },
      };

      this.errors.push(report);
      this.emit('error', report);

      this.log('error', component, error.message, {
        stack: error.stack,
        context,
      });
    }
  }

  startPerformanceMarker(component: string, operation: string): void {
    if (this.config.enablePerformanceLogging) {
      const key = `${component}:${operation}`;
      this.performanceMarkers.set(key, Date.now());
      const memoryUsage = process.memoryUsage();
      this.performanceMarkers.set(`${key}:memory`, memoryUsage.heapUsed);
    }
  }

  endPerformanceMarker(component: string, operation: string): void {
    if (this.config.enablePerformanceLogging) {
      const key = `${component}:${operation}`;
      const startTime = this.performanceMarkers.get(key);
      const startMemory = this.performanceMarkers.get(`${key}:memory`);

      if (startTime && startMemory) {
        const endTime = Date.now();
        const endMemory = process.memoryUsage().heapUsed;

        const metrics: PerformanceMetrics = {
          component,
          operation,
          startTime,
          endTime,
          duration: endTime - startTime,
          memory: {
            before: startMemory,
            after: endMemory,
            diff: endMemory - startMemory,
          },
        };

        this.metrics.push(metrics);
        this.emit('performance', metrics);

        this.log('debug', component, `Performance: ${operation}`, {
          duration: metrics.duration,
          memoryDiff: metrics.memory.diff,
        });

        this.performanceMarkers.delete(key);
        this.performanceMarkers.delete(`${key}:memory`);
      }
    }
  }

  debug(component: string, message: string, data?: any): void {
    this.log('debug', component, message, data);
  }

  info(component: string, message: string, data?: any): void {
    this.log('info', component, message, data);
  }

  warn(component: string, message: string, data?: any): void {
    this.log('warn', component, message, data);
  }

  getRecentLogs(count = 100): LogEntry[] {
    return this.logs.slice(-count);
  }

  getErrors(count = 100): ErrorReport[] {
    return this.errors.slice(-count);
  }

  getPerformanceMetrics(component?: string): PerformanceMetrics[] {
    return component ? this.metrics.filter(m => m.component === component) : this.metrics;
  }

  clearLogs(): void {
    this.logs = [];
    this.emit('logs_cleared');
  }

  clearErrors(): void {
    this.errors = [];
    this.emit('errors_cleared');
  }

  clearMetrics(): void {
    this.metrics = [];
    this.emit('metrics_cleared');
  }

  updateConfig(config: Partial<LogConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
    this.emit('config_updated', this.config);
  }

  getConfig(): LogConfig {
    return { ...this.config };
  }
}

export const analysisLogger = new AnalysisLogger();
export default AnalysisLogger;
