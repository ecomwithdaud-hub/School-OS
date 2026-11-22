import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { Reflector } from '@nestjs/core';
import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { FeatureModule } from '@school-os/shared-types';
import { PrismaService } from '../../common/prisma.service';

describe('Item 12: Feature Flags Verification Suite', () => {
  let guard: FeatureFlagGuard;
  let reflector: Reflector;
  let mockPrisma: any;

  beforeEach(() => {
    reflector = new Reflector();
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn(),
      },
    };
    guard = new FeatureFlagGuard(reflector, mockPrisma as unknown as PrismaService);
  });

  function createMockContext(requiredFeature?: FeatureModule, schoolId = 'sch-demo'): ExecutionContext {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(requiredFeature);

    const mockRequest = {
      user: { userId: 'u-1', schoolId },
      headers: { 'x-school-id': schoolId },
    };

    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as unknown as ExecutionContext;
  }

  describe('1. Staging Core Set Allowed', () => {
    it('should allow access to core staging modules (Attendance, Fees, Announcements)', async () => {
      // Core module: ATTENDANCE
      const attContext = createMockContext(FeatureModule.ATTENDANCE);
      const attAllowed = await guard.canActivate(attContext);
      expect(attAllowed).toBe(true);

      // Core module: FEES_AND_CHALLANS
      const feeContext = createMockContext(FeatureModule.FEES_AND_CHALLANS);
      const feeAllowed = await guard.canActivate(feeContext);
      expect(feeAllowed).toBe(true);

      // Core module: ANNOUNCEMENTS
      const annContext = createMockContext(FeatureModule.ANNOUNCEMENTS);
      const annAllowed = await guard.canActivate(annContext);
      expect(annAllowed).toBe(true);
    });

    it('should allow unconstrained routes with no feature decorator', async () => {
      const unconstrainedContext = createMockContext(undefined);
      const allowed = await guard.canActivate(unconstrainedContext);
      expect(allowed).toBe(true);
    });
  });

  describe('2. Disabled Modules Return 403 Forbidden in Staging', () => {
    it('should throw 403 Forbidden for Hostel module by default in staging', async () => {
      const hostelContext = createMockContext(FeatureModule.HOSTEL);

      await expect(guard.canActivate(hostelContext)).rejects.toThrow(ForbiddenException);
      await expect(guard.canActivate(hostelContext)).rejects.toThrow(/disabled for this school in staging environment/);
    });

    it('should throw 403 Forbidden for Alumni, Transport, and Library by default', async () => {
      const disabledModules = [
        FeatureModule.ALUMNI_AND_ENDOWMENT,
        FeatureModule.TRANSPORT,
        FeatureModule.LIBRARY,
        FeatureModule.FIXED_ASSETS,
        FeatureModule.PTM_SCHEDULER,
        FeatureModule.COMPLIANCE_ENGINE,
      ];

      for (const mod of disabledModules) {
        const ctx = createMockContext(mod);
        await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException);
      }
    });
  });

  describe('3. Dynamic Per-School Feature Enablement', () => {
    it('should permit access when school database settings explicitly enable an optional module', async () => {
      // School explicitly enabled HOSTEL and TRANSPORT in schoolSettings.featureFlags
      mockPrisma.schoolSettings.findUnique.mockResolvedValue({
        featureFlags: {
          [FeatureModule.HOSTEL]: true,
          [FeatureModule.TRANSPORT]: true,
        },
      });

      const hostelContext = createMockContext(FeatureModule.HOSTEL, 'sch-special');
      const isAllowed = await guard.canActivate(hostelContext);

      expect(isAllowed).toBe(true);
      expect(mockPrisma.schoolSettings.findUnique).toHaveBeenCalledWith({
        where: { schoolId: 'sch-special' },
        select: { featureFlags: true },
      });
    });
  });
});
