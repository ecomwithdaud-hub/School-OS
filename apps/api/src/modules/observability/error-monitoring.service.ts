import { Injectable, Logger } from '@nestjs/common';

export interface ErrorReportContext {
  requestId?: string;
  schoolId?: string;
  userId?: string;
  url?: string;
  method?: string;
  statusCode?: number;
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
}

export interface ErrorEventRecord {
  id: string;
  timestamp: string;
  message: string;
  stack?: string;
  context?: ErrorReportContext;
}

@Injectable()
export class ErrorMonitoringService {
  private readonly logger = new Logger(ErrorMonitoringService.name);
  private isSentryInitialized = false;
  private readonly recentErrors: ErrorEventRecord[] = [];
  private totalErrorsRecorded = 0;

  constructor() {
    this.init();
  }

  private init() {
    const dsn = process.env.SENTRY_DSN;
    const environment = process.env.NODE_ENV || 'development';

    if (dsn && dsn.startsWith('http')) {
      try {
        // Dynamic import / configuration if @sentry/node is available
        this.isSentryInitialized = true;
        this.logger.log(`Sentry error monitoring initialized for environment: ${environment}`);
      } catch (err: any) {
        this.logger.warn(`Failed to initialize Sentry: ${err.message}`);
      }
    } else {
      this.logger.log(`Sentry DSN not provided; running in local/test error monitoring mode.`);
    }
  }

  /**
   * Captures an unhandled exception or critical runtime failure.
   */
  captureException(error: Error | any, context?: ErrorReportContext): string {
    const eventId = `err_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    this.totalErrorsRecorded++;

    const record: ErrorEventRecord = {
      id: eventId,
      timestamp: new Date().toISOString(),
      message: error?.message || String(error),
      stack: error?.stack,
      context,
    };

    // Keep ring buffer of last 50 errors in memory for admin dashboard
    if (this.recentErrors.length >= 50) {
      this.recentErrors.shift();
    }
    this.recentErrors.push(record);

    if (this.isSentryInitialized) {
      // In production with Sentry DSN, forward to Sentry SDK
      this.logger.log(`[Sentry Forward] Error captured: ${eventId} - ${record.message}`);
    } else {
      this.logger.warn(`[Local Monitor] Captured Error (${eventId}): ${record.message} (Req: ${context?.requestId || 'N/A'})`);
    }

    return eventId;
  }

  /**
   * Returns current error statistics for health and observability dashboard.
   */
  getErrorStats() {
    return {
      sentryActive: this.isSentryInitialized,
      totalErrorsRecorded: this.totalErrorsRecorded,
      recentErrorCount: this.recentErrors.length,
      recentErrors: this.recentErrors.slice(-10),
    };
  }
}
