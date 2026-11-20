import { describe, it, expect } from 'vitest';
import { Role, Permission } from '@school-os/shared-types';
import { hasPermission, canAccessCampus, UserContext } from './guards';

describe('RBAC & Campus Isolation Guards', () => {
  const boysCampusId = 'campus-boys-uuid';
  const girlsCampusId = 'campus-girls-uuid';

  it('proves Boys Campus Teacher cannot access Girls Campus', () => {
    const teacherContext: UserContext = {
      userId: 'teacher-1',
      schoolId: 'school-lcphs',
      roles: [
        {
          role: Role.TEACHER,
          campusScope: 'BOYS',
          campusId: boysCampusId,
        },
      ],
    };

    expect(canAccessCampus(teacherContext, boysCampusId, 'BOYS')).toBe(true);
    expect(canAccessCampus(teacherContext, girlsCampusId, 'GIRLS')).toBe(false);
  });

  it('allows Principal or Super Admin to access both campuses', () => {
    const principalContext: UserContext = {
      userId: 'principal-1',
      schoolId: 'school-lcphs',
      roles: [
        {
          role: Role.PRINCIPAL,
          campusScope: 'BOTH',
        },
      ],
    };

    expect(canAccessCampus(principalContext, boysCampusId, 'BOYS')).toBe(true);
    expect(canAccessCampus(principalContext, girlsCampusId, 'GIRLS')).toBe(true);
  });

  it('enforces least-privilege permissions on roles', () => {
    const teacherContext: UserContext = {
      userId: 'teacher-1',
      schoolId: 'school-lcphs',
      roles: [
        {
          role: Role.TEACHER,
          campusScope: 'BOYS',
          campusId: boysCampusId,
        },
      ],
    };

    // Teacher can mark attendance but CANNOT view or manage ledger
    expect(hasPermission(teacherContext, Permission.ATTENDANCE_MARK)).toBe(true);
    expect(hasPermission(teacherContext, Permission.LEDGER_VIEW)).toBe(false);
    expect(hasPermission(teacherContext, Permission.CHALLAN_MINT)).toBe(false);
  });

  it('allows Accounts Officer to manage fee structures and view ledger, but not mark attendance', () => {
    const accountsContext: UserContext = {
      userId: 'accounts-1',
      schoolId: 'school-lcphs',
      roles: [
        {
          role: Role.ACCOUNTS_OFFICER,
          campusScope: 'BOTH',
        },
      ],
    };

    expect(hasPermission(accountsContext, Permission.CHALLAN_MINT)).toBe(true);
    expect(hasPermission(accountsContext, Permission.PAYMENT_VERIFY)).toBe(true);
    expect(hasPermission(accountsContext, Permission.ATTENDANCE_MARK)).toBe(false);
  });
});
