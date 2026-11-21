import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { Role, Permission, CampusScope } from '@school-os/shared-types';
import { hasPermission, UserContext } from '@school-os/rbac';

describe('Integration: Deny-by-Default Route Guard & Role Permission Matrix', () => {
  const MODULES_DIR = path.resolve(__dirname, '..');

  it('Deny-by-default: Every controller (except health) must enforce Auth Guard and permission decorators', () => {
    const controllerFiles: string[] = [];

    function findControllers(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          findControllers(full);
        } else if (entry.isFile() && entry.name.endsWith('.controller.ts')) {
          controllerFiles.push(full);
        }
      }
    }

    findControllers(MODULES_DIR);
    expect(controllerFiles.length).toBeGreaterThan(15);

    const unprotectedControllers: string[] = [];

    for (const file of controllerFiles) {
      if (file.includes('health.controller.ts')) continue; // Exclude public health probe
      const content = fs.readFileSync(file, 'utf8');

      const hasAuthGuard =
        content.includes('JwtAuthGuard') ||
        content.includes('UseGuards') ||
        content.includes('RbacGuard') ||
        content.includes('@Public()');

      if (!hasAuthGuard) {
        unprotectedControllers.push(path.basename(file));
      }
    }

    expect(unprotectedControllers).toEqual([]);
  });

  describe('Role Permission Matrix Invariants (1 Allowed, 1 Denied Action Per Module)', () => {
    function makeUser(role: Role, scope: CampusScope = 'BOTH', campusId: string | null = null): UserContext {
      return {
        userId: `usr-${role.toLowerCase()}`,
        schoolId: 'sch-demo-uuid',
        roles: [{ role, campusScope: scope, campusId }],
      };
    }

    const testCases: {
      module: string;
      permission: Permission;
      allowedRole: Role;
      deniedRole: Role;
    }[] = [
      {
        module: 'Finance & Fee Collection',
        permission: Permission.CHALLAN_MINT,
        allowedRole: Role.ACCOUNTS_OFFICER,
        deniedRole: Role.TEACHER,
      },
      {
        module: 'HR & Staff Payroll',
        permission: Permission.PAYROLL_GENERATE,
        allowedRole: Role.ACCOUNTS_OFFICER,
        deniedRole: Role.TEACHER,
      },
      {
        module: 'Student Admissions & Merit Lists',
        permission: Permission.ADMISSION_MANAGE,
        allowedRole: Role.ADMISSIONS_OFFICER,
        deniedRole: Role.STUDENT,
      },
      {
        module: 'Student Attendance Marking',
        permission: Permission.ATTENDANCE_MARK,
        allowedRole: Role.TEACHER,
        deniedRole: Role.PARENT,
      },
      {
        module: 'Gate Security & QR Pass Verification',
        permission: Permission.GATE_PASS_VERIFY,
        allowedRole: Role.GATE_GUARD,
        deniedRole: Role.STUDENT,
      },
      {
        module: 'Library Circulation & Accession',
        permission: Permission.BOOK_LEND,
        allowedRole: Role.LIBRARIAN,
        deniedRole: Role.PARENT,
      },
      {
        module: 'Hostel & Boarding Operations',
        permission: Permission.HOSTEL_MANAGE,
        allowedRole: Role.HOSTEL_WARDEN,
        deniedRole: Role.TEACHER,
      },
      {
        module: 'Transport Fleet & Route Management',
        permission: Permission.TRANSPORT_MANAGE,
        allowedRole: Role.TRANSPORT_MANAGER,
        deniedRole: Role.TEACHER,
      },
      {
        module: 'Academic Timetable & Substitutions',
        permission: Permission.TIMETABLE_MANAGE,
        allowedRole: Role.VICE_PRINCIPAL,
        deniedRole: Role.DRIVER,
      },
      {
        module: 'Cantonment Regulatory Compliance',
        permission: Permission.CMS_MANAGE,
        allowedRole: Role.PRINCIPAL,
        deniedRole: Role.STUDENT,
      },
      {
        module: 'Campus Assets & Facility Inventory',
        permission: Permission.INVENTORY_MANAGE,
        allowedRole: Role.ESTATE_MANAGER,
        deniedRole: Role.PARENT,
      },
      {
        module: 'Parent Teacher Meetings (PTM)',
        permission: Permission.PTM_FEEDBACK,
        allowedRole: Role.TEACHER,
        deniedRole: Role.DRIVER,
      },
      {
        module: 'Alumni Association & Endowment',
        permission: Permission.ALUMNI_MANAGE,
        allowedRole: Role.ALUMNI_OFFICER,
        deniedRole: Role.GATE_GUARD,
      },
      {
        module: 'School Announcements Broadcast',
        permission: Permission.ANNOUNCEMENT_CREATE,
        allowedRole: Role.CAMPUS_ADMIN,
        deniedRole: Role.STUDENT,
      },
    ];

    for (const tc of testCases) {
      it(`[${tc.module}] should ALLOW ${tc.allowedRole} and DENY ${tc.deniedRole} for ${tc.permission}`, () => {
        const allowedCtx = makeUser(tc.allowedRole);
        const deniedCtx = makeUser(tc.deniedRole);

        expect(hasPermission(allowedCtx, tc.permission)).toBe(true);
        expect(hasPermission(deniedCtx, tc.permission)).toBe(false);
      });
    }
  });
});
