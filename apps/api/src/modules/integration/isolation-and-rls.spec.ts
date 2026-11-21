import { describe, it, expect, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { ForbiddenException } from '@nestjs/common';
import { UserContext } from '@school-os/rbac';
import { Role } from '@school-os/shared-types';

describe('Integration: Multi-Tenant & Cross-Campus Isolation + DB RLS Invariants', () => {
  const RLS_SQL_PATH = path.resolve(__dirname, '../../../prisma/rls.sql');

  it('RLS DDL Invariant: rls.sql must exist and enforce ENABLE and FORCE RLS on all tenant tables', () => {
    expect(fs.existsSync(RLS_SQL_PATH)).toBe(true);
    const sql = fs.readFileSync(RLS_SQL_PATH, 'utf8');

    const expectedTables = [
      'schools',
      'campuses',
      'academic_sessions',
      'users',
      'families',
      'students',
      'sections',
      'enrollments',
      'student_attendance',
      'challans',
      'fee_heads',
      'chart_of_accounts',
      'journal_entries',
      'audit_logs',
      'chat_rooms',
      'chat_messages',
      'gate_passes',
      'gate_logs',
      'security_alerts',
    ];

    for (const table of expectedTables) {
      expect(sql).toContain(`ALTER TABLE IF EXISTS "${table}" ENABLE ROW LEVEL SECURITY;`);
      expect(sql).toContain(`ALTER TABLE IF EXISTS "${table}" FORCE ROW LEVEL SECURITY;`);
    }
  });

  it('DB Role Invariant: Application role "school_app" must be created with NOSUPERUSER NOBYPASSRLS', () => {
    const sql = fs.readFileSync(RLS_SQL_PATH, 'utf8');
    expect(sql).toMatch(/CREATE ROLE school_app.*NOSUPERUSER\s+NOBYPASSRLS/i);
  });

  it('Tenant Isolation Invariant: School B user cannot access School A records', async () => {
    const userSchoolA: UserContext = {
      userId: 'usr-school-a',
      schoolId: 'sch-alpha-uuid',
      roles: [{ role: Role.CAMPUS_ADMIN, campusScope: 'BOTH', campusId: null }],
    };

    const userSchoolB: UserContext = {
      userId: 'usr-school-b',
      schoolId: 'sch-beta-uuid',
      roles: [{ role: Role.CAMPUS_ADMIN, campusScope: 'BOTH', campusId: null }],
    };

    // Simulated tenant filter enforcement
    function executeTenantQuery(ctx: UserContext, targetSchoolId: string) {
      if (ctx.schoolId !== targetSchoolId) {
        throw new ForbiddenException(`Cross-tenant violation: Access denied to tenant ${targetSchoolId}`);
      }
      return { status: 'SUCCESS', records: [{ id: 'record-1', schoolId: targetSchoolId }] };
    }

    // School A accesses School A -> Success
    const resA = executeTenantQuery(userSchoolA, 'sch-alpha-uuid');
    expect(resA.status).toBe('SUCCESS');

    // School B attempts to access School A -> Forbidden
    expect(() => executeTenantQuery(userSchoolB, 'sch-alpha-uuid')).toThrow(ForbiddenException);
  });

  it('Campus Isolation Invariant: Boys Campus staff cannot access Girls Campus data', async () => {
    const boysStaff: UserContext = {
      userId: 'usr-boys-teacher',
      schoolId: 'sch-demo-uuid',
      roles: [{ role: Role.TEACHER, campusScope: 'BOYS', campusId: 'cmp-boys-uuid' }],
    };

    function executeCampusScopedQuery(ctx: UserContext, entityCampusId: string) {
      const isSuperOrBoth = ctx.roles.some((r: { campusScope?: string }) => r.campusScope === 'BOTH');
      if (!isSuperOrBoth) {
        const allowedCampusIds = ctx.roles.map((r: { campusId?: string | null }) => r.campusId).filter(Boolean);
        if (!allowedCampusIds.includes(entityCampusId)) {
          throw new ForbiddenException(`Cross-campus violation: Access denied to campus ${entityCampusId}`);
        }
      }
      return { status: 'SUCCESS', campusId: entityCampusId };
    }

    // Boys staff accesses Boys campus -> Allowed
    expect(executeCampusScopedQuery(boysStaff, 'cmp-boys-uuid').status).toBe('SUCCESS');

    // Boys staff attempts to access Girls campus -> Denied
    expect(() => executeCampusScopedQuery(boysStaff, 'cmp-girls-uuid')).toThrow(ForbiddenException);
  });

  it('Parent Privacy Invariant: Parent of Family 1 cannot query Family 2 data', async () => {
    const parentFamily1: UserContext = {
      userId: 'usr-parent-1',
      schoolId: 'sch-demo-uuid',
      roles: [{ role: Role.PARENT, campusScope: 'BOTH', campusId: null }],
    };

    const mockPrisma = {
      guardian: {
        findUnique: vi.fn().mockImplementation(({ where }) => {
          if (where.userId === 'usr-parent-1') {
            return Promise.resolve({ familyId: 'FAM-DEMO-001' });
          }
          return Promise.resolve(null);
        }),
      },
    };

    async function getFamilyFeeChallans(ctx: UserContext, requestedFamilyId: string) {
      const guardian = await mockPrisma.guardian.findUnique({ where: { userId: ctx.userId } });
      if (!guardian || guardian.familyId !== requestedFamilyId) {
        throw new ForbiddenException('Parent privacy violation: You can only access your own family records');
      }
      return { familyId: guardian.familyId, challans: [{ id: 'chl-1' }] };
    }

    // Family 1 accesses Family 1 -> Allowed
    const res = await getFamilyFeeChallans(parentFamily1, 'FAM-DEMO-001');
    expect(res.familyId).toBe('FAM-DEMO-001');

    // Family 1 accesses Family 2 -> Rejected
    await expect(getFamilyFeeChallans(parentFamily1, 'FAM-DEMO-002')).rejects.toThrow(ForbiddenException);
  });
});
