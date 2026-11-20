import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../prisma.service';
import { UserContext } from '@school-os/rbac';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;

    // Only audit mutating actions
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (!isMutation) {
      return next.handle();
    }

    const user = request.user as UserContext | undefined;
    const ip = request.ip || request.headers['x-forwarded-for'] || '127.0.0.1';
    const path = request.url;

    return next.handle().pipe(
      tap({
        next: async (res) => {
          if (user && user.schoolId) {
            try {
              await this.prisma.auditLog.create({
                data: {
                  schoolId: user.schoolId,
                  actorUserId: user.userId,
                  action: `${method} ${path}`,
                  entity: 'API_ENDPOINT',
                  entityId: (res as any)?.id || 'N/A',
                  afterJson: res ? JSON.parse(JSON.stringify(res)) : null,
                  ipAddress: String(ip),
                },
              });
            } catch (err) {
              console.error('Audit log write error:', err);
            }
          }
        },
      })
    );
  }
}
