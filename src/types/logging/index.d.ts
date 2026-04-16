declare module 'logging' {
  export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

  export interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: Date;
    context?: Record<string, any>;
    error?: Error;
  }

  export interface LoggerConfig {
    minLevel?: LogLevel;
    enableConsole?: boolean;
    enableFile?: boolean;
    filePath?: string;
    formatters?: {
      [key in LogLevel]?: (entry: LogEntry) => string;
    };
  }

  export interface Logger {
    debug(message: string, context?: Record<string, any>): void;
    info(message: string, context?: Record<string, any>): void;
    warn(message: string, context?: Record<string, any>): void;
    error(message: string, error?: Error, context?: Record<string, any>): void;
    setConfig(config: LoggerConfig): void;
    getEntries(level?: LogLevel): LogEntry[];
  }

  export const createLogger: (config?: LoggerConfig) => Logger;
  export const getLogger: () => Logger;
}
