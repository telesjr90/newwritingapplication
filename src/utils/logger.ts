/**
 * Log levels supported by the logger.
 */
export type LogLevel = "debug" | "info" | "warn" | "error";

/**
 * Log categories for different parts of the application.
 */
export type LogCategory =
  | "ui"
  | "worker"
  | "analysis"
  | "system"
  | "store"
  | "hooks"
  | "editor";

/**
 * Configuration options for the logger.
 */
interface LoggerConfig {
  level: LogLevel;
  prefix?: string;
  timestamp?: boolean;
}

/**
 * Interface for logger methods
 */
interface ILogger {
  debug(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, error?: Error): void;
}

class LoggerService {
  private config: LoggerConfig = {
    level: "info",
    prefix: "[App]",
    timestamp: true,
  };

  constructor(config?: Partial<LoggerConfig>) {
    this.config = { ...this.config, ...config };
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(
    level: string,
    message: string,
    ...args: unknown[]
  ): string {
    const parts = [
      this.config.timestamp ? `[${this.getTimestamp()}]` : "",
      this.config.prefix,
      `[${level.toUpperCase()}]`,
      message,
      ...args.map((arg) =>
        typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg)
      ),
    ];

    return parts.filter(Boolean).join(" ");
  }

  public debug(message: string, ...args: unknown[]): void {
    if (this.config.level === "debug") {
      // eslint-disable-next-line no-console
      console.debug(this.formatMessage("debug", message, ...args));
    }
  }

  public info(message: string, ...args: unknown[]): void {
    if (["debug", "info"].includes(this.config.level)) {
      // eslint-disable-next-line no-console
      console.info(this.formatMessage("info", message, ...args));
    }
  }

  public warn(message: string, ...args: unknown[]): void {
    if (["debug", "info", "warn"].includes(this.config.level)) {
      // eslint-disable-next-line no-console
      console.warn(this.formatMessage("warn", message, ...args));
    }
  }

  public error(message: string, error?: Error, ...args: unknown[]): void {
    // Always log errors regardless of level
    // eslint-disable-next-line no-console
    console.error(
      this.formatMessage(
        "error",
        message,
        error ? `${error.name}: ${error.message}\n${error.stack}` : "",
        ...args
      )
    );
  }

  public setConfig(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

export const Logger = new LoggerService({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
});

/**
 * Create a logger instance for a specific category.
 * @param _category - Category for the logger (unused for now but kept for future use)
 */
export function createLogger(_category: LogCategory): ILogger {
  return {
    debug: (message: string, data?: unknown): void =>
      Logger.debug(message, data),
    info: (message: string, data?: unknown): void => Logger.info(message, data),
    warn: (message: string, data?: unknown): void => Logger.warn(message, data),
    error: (message: string, error?: Error): void =>
      Logger.error(message, error),
  };
}
