export interface LoggerOptions {
  level?: 'debug' | 'info' | 'warn' | 'error';
  context?: Record<string, unknown>;
}

class Logger {
  private level: string = 'info';

  public debug(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('debug')) {
      console.debug(message, context);
    }
  }

  public info(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('info')) {
      console.info(message, context);
    }
  }

  public warn(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('warn')) {
      console.warn(message, context);
    }
  }

  public error(message: string, error?: unknown): void {
    if (this.shouldLog('error')) {
      console.error(message, error instanceof Error ? error.stack : error);
    }
  }

  public setLevel(level: string): void {
    this.level = level;
  }

  private shouldLog(messageLevel: string): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.level);
    const messageLevelIndex = levels.indexOf(messageLevel);
    return messageLevelIndex >= currentLevelIndex;
  }
}

export const logger = new Logger();
