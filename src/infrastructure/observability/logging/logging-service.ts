import { v4 as uuidv4 } from 'uuid';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: Error;
}

export interface LoggingService {
  debug(message: string, context?: Record<string, unknown>): void;
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(
    message: string,
    error?: Error,
    context?: Record<string, unknown>
  ): void;
}

class LocalLoggingService implements LoggingService {
  private readonly maxLogEntries = 1000;
  private logEntries: LogEntry[] = [];

  private createLogEntry(
    level: LogLevel,
    message: string,
    error?: Error,
    context?: Record<string, unknown>
  ): LogEntry {
    return {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error,
    };
  }

  private log(entry: LogEntry): void {
    this.logEntries.push(entry);
    if (this.logEntries.length > this.maxLogEntries) {
      this.logEntries.shift();
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      const { level, message, context, error } = entry;
      const logMethod = level.toLowerCase() as keyof Console;
      console[logMethod](message, context || '', error || '');
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.log(this.createLogEntry(LogLevel.DEBUG, message, undefined, context));
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log(this.createLogEntry(LogLevel.INFO, message, undefined, context));
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log(this.createLogEntry(LogLevel.WARN, message, undefined, context));
  }

  error(
    message: string,
    error?: Error,
    context?: Record<string, unknown>
  ): void {
    this.log(this.createLogEntry(LogLevel.ERROR, message, error, context));
  }

  getLogEntries(): LogEntry[] {
    return [...this.logEntries];
  }

  clearLogs(): void {
    this.logEntries = [];
  }
}

export const loggingService = new LocalLoggingService();
