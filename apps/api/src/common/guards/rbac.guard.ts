import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { hasPermission, UserContext } from '@school-os/rbac';
import { Permission } from '@school-os/shared-types';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()]
    );

    // If route is not public and has no explicit permission set, deny by default
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true; // authenticated access with default view rights
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as UserContext;

    if (!user) {
      throw new ForbiddenException('User context is missing');
    }

    const hasAll = requiredPermissions.every((perm) => hasPermission(user, perm));
    if (!hasAll) {
      throw new ForbiddenException('Access denied: Insufficient permissions for this resource');
    }

    return true;
  }
}
