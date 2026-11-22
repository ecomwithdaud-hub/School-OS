import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ErrorMonitoringService } from '../../modules/observability/error-monitoring.service';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  constructor(private readonly errorMonitoring?: ErrorMonitoringService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const requestId = request.requestId || request.headers?.['x-request-id'] || 'req-unknown';

    let message: string | object = 'Internal server error';
    let errorType = 'InternalServerError';

    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        message = (res as any).message || res;
        errorType = (res as any).error || exception.name;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errorType = exception.name;
    }

    // Capture 500-level unexpected runtime errors in Sentry / Error Monitoring
    if (status >= 500 && this.errorMonitoring) {
      this.errorMonitoring.captureException(exception, {
        requestId,
        schoolId: request.user?.schoolId,
        userId: request.user?.userId,
        url: request.url,
        method: request.method,
        statusCode: status,
      });
    }

    const payload = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
      error: errorType,
      message,
    };

    if (response.status && typeof response.status === 'function') {
      response.status(status).send(payload);
    } else {
      // In case of non-Fastify raw response mock in tests
      response.statusCode = status;
      response.end?.(JSON.stringify(payload));
    }
  }
}
