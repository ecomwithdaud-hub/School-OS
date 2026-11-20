import { Role, Permission, CampusScope } from '@school-os/shared-types';
import { ROLE_PERMISSIONS } from './matrix';

export interface UserContext {
  userId: string;
  schoolId: string;
  roles: Array<{
    role: Role;
    campusScope: CampusScope;
    campusId?: string | null;
  }>;
}

/**
 * Validates whether a user context possesses the required permission.
 */
export function hasPermission(context: UserContext, requiredPermission: Permission): boolean {
  if (!context || !context.roles || context.roles.length === 0) {
    return false;
  }

  for (const userRole of context.roles) {
    if (userRole.role === Role.SUPER_ADMIN) {
      return true;
    }
    const permissions = ROLE_PERMISSIONS[userRole.role];
    if (permissions && permissions.includes(requiredPermission)) {
      return true;
    }
  }

  return false;
}

/**
 * Validates whether a user has operational access to a specific campus.
 */
export function canAccessCampus(
  context: UserContext,
  targetCampusId: string,
  targetCampusCode: 'BOYS' | 'GIRLS'
): boolean {
  if (!context || !context.roles) return false;

  for (const userRole of context.roles) {
    if (userRole.role === Role.SUPER_ADMIN || userRole.campusScope === 'BOTH') {
      return true;
    }
    if (userRole.campusScope === targetCampusCode) {
      if (!userRole.campusId || userRole.campusId === targetCampusId) {
        return true;
      }
    }
  }

  return false;
}
