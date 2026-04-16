import { SecurityContext } from '@/utils/security/SecurityContext';

interface AuditLogConfig {
  enableConsole: boolean;
  enableFileLogging: boolean;
  logPath: string;
  retentionDays: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  includeStackTrace: boolean;
}

interface AuditLogEntry {
  id: string;
  timestamp: number;
  level: 'debug' | 'info' | 'warn' | 'error';
  category: 'security' | 'performance' | 'system' | 'user' | 'data';
  action: string;
  userId?: string;
  resourceId?: string;
  details: Record<string, any>;
  metadata: {
    ip?: string;
    userAgent?: string;
    sessionId?: string;
    stackTrace?: string;
  };
}

export class AuditLogger {
  private config: AuditLogConfig;
  private securityContext: SecurityContext;
  private logBuffer: AuditLogEntry[] = [];
  private flushInterval: NodeJS.Timer | null = null;

  constructor(
    securityContext: SecurityContext,
    config: Partial<AuditLogConfig> = {}
  ) {
    this.securityContext = securityContext;
    this.config = {
      enableConsole: true,
      enableFileLogging: true,
      logPath: './logs/audit',
      retentionDays: 90,
      logLevel: 'info',
      includeStackTrace: true,
      ...config
    };

    this.initializeLogger();
  }

  private initializeLogger(): void {
    // Set up flush interval for buffered logs
    this.flushInterval = setInterval(() => {
      this.flushLogs();
    }, 5000); // Flush every 5 seconds
  }

  async log(
    level: AuditLogEntry['level'],
    category: AuditLogEntry['category'],
    action: string,
    details: Record<string, any>,
    metadata: Partial<AuditLogEntry['metadata']> = {}
  ): Promise<void> {
    if (!this.shouldLog(level)) {return;}

    const entry: AuditLogEntry = {
      id: this.generateLogId(),
      timestamp: Date.now(),
      level,
      category,
      action,
      details,
      metadata: {
        ...metadata,
        stackTrace: this.config.includeStackTrace ? new Error().stack : undefined
      }
    };

    // Add to buffer
    this.logBuffer.push(entry);

    // Immediate console logging if enabled
    if (this.config.enableConsole) {
      this.logToConsole(entry);
    }

    // Flush immediately if error
    if (level === 'error') {
      await this.flushLogs();
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0) {return;}

    const logsToFlush = [...this.logBuffer];
    this.logBuffer = [];

    if (this.config.enableFileLogging) {
      await this.writeLogsToFile(logsToFlush);
    }
  }

  private async writeLogsToFile(logs: AuditLogEntry[]): Promise<void> {
    // Implementation for writing logs to file system
    // This would typically use Node.js fs module
    console.log('Writing logs to file:', logs.length, 'entries');
  }

  private logToConsole(entry: AuditLogEntry): void {
    const timestamp = new Date(entry.timestamp).toISOString();
    const message = `[${timestamp}] ${entry.level.toUpperCase()} [${entry.category}] ${entry.action}`;
    
    switch (entry.level) {
      case 'error':
        console.error(message, entry.details);
        break;
      case 'warn':
        console.warn(message, entry.details);
        break;
      case 'info':
        console.info(message, entry.details);
        break;
      case 'debug':
        console.debug(message, entry.details);
        break;
    }
  }

  private shouldLog(level: AuditLogEntry['level']): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    const configLevel = levels.indexOf(this.config.logLevel);
    const messageLevel = levels.indexOf(level);
    return messageLevel >= configLevel;
  }

  private generateLogId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async cleanupOldLogs(): Promise<void> {
    // Implementation for cleaning up old log files
    // This would typically use Node.js fs module
    console.log('Cleaning up logs older than', this.config.retentionDays, 'days');
  }

  getLogLevel(): string {
    return this.config.logLevel;
  }

  setLogLevel(level: AuditLogConfig['logLevel']): void {
    this.config.logLevel = level;
  }

  dispose(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
    this.flushLogs().catch(console.error);
  }
} 