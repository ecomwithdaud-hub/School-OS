import { SetMetadata } from '@nestjs/common';
import { Permission } from '@school-os/shared-types';

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermission = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
