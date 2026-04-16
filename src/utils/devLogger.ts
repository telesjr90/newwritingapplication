import winston from 'winston';

export class DevLogger {
  private logger: winston.Logger;
  private baseContext: Record<string, any>;

  constructor(baseContext: Record<string, any> = {}) {
    this.baseContext = baseContext;
    this.logger = winston.createLogger({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...rest }) => {
          const context = Object.keys(rest).length > 0 
            ? `\n${JSON.stringify(rest, null, 2)}`
            : '';
          return `${timestamp} ${level}: ${message}${context}`;
        })
      ),
      transports: [
        new winston.transports.Console(),
        new winston.transports.File({ 
          filename: 'logs/dev.log',
          level: 'debug',
        }),
      ],
    });
  }

  public info(message: string, context: Record<string, any> = {}): void {
    this.logger.info(message, this.createContext(context));
  }

  public warn(message: string, context: Record<string, any> = {}): void {
    this.logger.warn(message, this.createContext(context));
  }

  public error(message: string, error: Error | Record<string, any>): void {
    const errorContext = this.formatError(error);
    this.logger.error(message, this.createContext({ error: errorContext }));
  }

  public debug(message: string, context: Record<string, any> = {}): void {
    this.logger.debug(message, this.createContext(context));
  }

  private createContext(context: Record<string, any>): Record<string, any> {
    return {
      ...this.baseContext,
      ...context,
      timestamp: new Date().toISOString(),
    };
  }

  private formatError(error: Error | Record<string, any>): Record<string, any> {
    if (error instanceof Error) {
      return {
        message: error.message,
        stack: error.stack,
        name: error.name,
      };
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return {
        message: error.message,
        ...error,
      };
    }

    return error;
  }
}

export const devLogger = new DevLogger(); 