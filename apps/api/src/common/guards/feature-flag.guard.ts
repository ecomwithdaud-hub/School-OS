import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FEATURE_MODULE_KEY } from '../decorators/require-feature.decorator';
import { FeatureModule, DEFAULT_STAGING_FEATURE_FLAGS } from '@school-os/shared-types';
import { PrismaService } from '../prisma.service';

@Injectable()
export class FeatureFlagGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma?: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredFeature = this.reflector.getAllAndOverride<FeatureModule>(
      FEATURE_MODULE_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredFeature) {
      return true; // No feature flag constraint on this route
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const schoolId = user?.schoolId || request.headers?.['x-school-id'];

    let effectiveFlags = { ...DEFAULT_STAGING_FEATURE_FLAGS };

    if (schoolId && this.prisma) {
      try {
        const settings = await this.prisma.schoolSettings.findUnique({
          where: { schoolId },
          select: { featureFlags: true },
        });
        if (settings && settings.featureFlags && typeof settings.featureFlags === 'object') {
          effectiveFlags = {
            ...effectiveFlags,
            ...(settings.featureFlags as Record<string, boolean>),
          };
        }
      } catch {
        // Fallback to default staging flags
      }
    }

    const isEnabled = effectiveFlags[requiredFeature];

    if (!isEnabled) {
      throw new ForbiddenException(
        `Feature module '${requiredFeature}' is disabled for this school in staging environment. Contact your administrator to enable this module.`
      );
    }

    return true;
  }
}
