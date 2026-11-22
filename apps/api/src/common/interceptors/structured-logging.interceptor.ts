import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import * as crypto from 'crypto';
import { UserContext } from '@school-os/rbac';

export interface StructuredLogPayload {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  requestId: string;
  method: string;
  url: string;
  statusCode?: number;
  durationMs: number;
  schoolId?: string;
  userId?: string;
  clientIp: string;
  userAgent?: string;
  error?: string;
}

@Injectable()
export class StructuredLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const http = context.switchToHttp();
    const request = http.getRequest();
    const reply = http.getResponse();

    // Assign or propagate request ID
    const incomingReqId = request.headers?.['x-request-id'] || request.id;
    const requestId = (typeof incomingReqId === 'string' && incomingReqId.length > 0)
      ? incomingReqId
      : crypto.randomUUID();

    // Set on request and response headers
    request.requestId = requestId;
    if (reply?.header) {
      reply.header('x-request-id', requestId);
    } else if (reply?.setHeader) {
      reply.setHeader('x-request-id', requestId);
    }

    const clientIp = request.ip || request.headers?.['x-forwarded-for'] || '127.0.0.1';
    const userAgent = request.headers?.['user-agent'] || 'unknown';
    const method = request.method;
    const url = request.url;

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - start;
        const statusCode = reply?.statusCode || 200;
        const user = request.user as UserContext | undefined;

        const logEntry: StructuredLogPayload = {
          timestamp: new Date().toISOString(),
          level: statusCode >= 400 ? 'warn' : 'info',
          requestId,
          method,
          url,
          statusCode,
          durationMs,
          schoolId: user?.schoolId,
          userId: user?.userId,
          clientIp: String(clientIp),
          userAgent: String(userAgent),
        };

        // Output as formatted JSON line in production/staging environments
        if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging') {
          console.log(JSON.stringify(logEntry));
        } else {
          this.logger.log(`[${requestId.slice(0, 8)}] ${method} ${url} ${statusCode} +${durationMs}ms`);
        }
      }),
      catchError((err) => {
        const durationMs = Date.now() - start;
        const statusCode = err?.status || err?.statusCode || 500;
        const user = request.user as UserContext | undefined;

        const errorLog: StructuredLogPayload = {
          timestamp: new Date().toISOString(),
          level: 'error',
          requestId,
          method,
          url,
          statusCode,
          durationMs,
          schoolId: user?.schoolId,
          userId: user?.userId,
          clientIp: String(clientIp),
          userAgent: String(userAgent),
          error: err?.message || 'Unknown error',
        };

        if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging') {
          console.error(JSON.stringify(errorLog));
        } else {
          this.logger.error(`[${requestId.slice(0, 8)}] ${method} ${url} ${statusCode} +${durationMs}ms - Error: ${err?.message}`);
        }

        throw err;
      })
    );
  }
}
