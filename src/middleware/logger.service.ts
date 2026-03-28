import { Injectable, Logger } from '@nestjs/common';
import * as winston from 'winston';
import * as winstonDailyRotateFile from 'winston-daily-rotate-file';
import * as path from 'path';

const logDir = process.env.LOG_DIR || './logs';

const transportsConfig = [
  new winston.transports.Console(),
  new winstonDailyRotateFile({
    filename: path.join(logDir, 'trail-making-service-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: process.env.LOG_LEVEL || 'info',
    zippedArchive: true,
  }),
];

const loggerConfig = {
  transports: transportsConfig,
  exceptionHandlers: [new winston.transports.Console()],
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.json(),
  ),
};

@Injectable()
export class AppLoggerService {
  private readonly logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger(loggerConfig);
  }

  // Required by NestJS LoggerService interface
  log(message: string, context?: string) {
    this.info(message, context);
  }

  info(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  error(message: string, stack?: string, context?: string) {
    this.logger.error(message, { stack, context });
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, { context });
  }
}
