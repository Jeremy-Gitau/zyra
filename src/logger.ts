/**
 * Logging utility for Zyra
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  SILENT = 4
}

export interface LogOptions {
  level?: LogLevel;
  enableTimestamp?: boolean;
  enableColors?: boolean;
}

class Logger {
  private level: LogLevel = LogLevel.INFO;
  private enableTimestamp: boolean = true;
  private enableColors: boolean = true;

  configure(options: LogOptions): void {
    if (options.level !== undefined) this.level = options.level;
    if (options.enableTimestamp !== undefined) this.enableTimestamp = options.enableTimestamp;
    if (options.enableColors !== undefined) this.enableColors = options.enableColors;
  }

  private formatMessage(level: string, message: string, color?: string): string {
    const timestamp = this.enableTimestamp ? `[${new Date().toISOString()}]` : '';
    const levelStr = `[${level}]`;
    
    if (this.enableColors && color) {
      return `${timestamp} ${color}${levelStr}\x1b[0m ${message}`;
    }
    return `${timestamp} ${levelStr} ${message}`;
  }

  debug(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.debug(this.formatMessage('DEBUG', message, '\x1b[36m'), ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.INFO) {
      console.info(this.formatMessage('INFO', message, '\x1b[32m'), ...args);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(this.formatMessage('WARN', message, '\x1b[33m'), ...args);
    }
  }

  error(message: string, error?: Error | any): void {
    if (this.level <= LogLevel.ERROR) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(this.formatMessage('ERROR', message, '\x1b[31m'), errorMessage);
      if (error instanceof Error && error.stack) {
        console.error(error.stack);
      }
    }
  }

  action(action: string, target: string): void {
    if (this.level <= LogLevel.INFO) {
      console.log(this.formatMessage('ACTION', `${action} -> ${target}`, '\x1b[35m'));
    }
  }

  performance(operation: string, duration: number): void {
    if (this.level <= LogLevel.DEBUG) {
      const durationStr = duration < 1000 ? `${duration}ms` : `${(duration / 1000).toFixed(2)}s`;
      console.log(this.formatMessage('PERF', `${operation} took ${durationStr}`, '\x1b[34m'));
    }
  }
}

export const logger = new Logger();
