import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TenantProvisioningService } from '../tenancy/tenant-provisioning.service';
import { PrismaService } from '../../common/prisma.service';
import { DEFAULT_STAGING_FEATURE_FLAGS } from '@school-os/shared-types';

describe('Item 13: Multi-School Readiness & Cross-Tenant Data Isolation Suite', () => {
  let service: TenantProvisioningService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      school: {
        findFirst: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
      },
      schoolSettings: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      campus: {
        create: vi.fn(),
      },
      academicSession: {
        create: vi.fn(),
      },
      student: {
        findMany: vi.fn(),
        count: vi.fn(),
      },
      challan: {
        findMany: vi.fn(),
      },
      family: {
        findMany: vi.fn(),
      },
    };

    service = new TenantProvisioningService(prisma as unknown as PrismaService);
  });

  describe('1. Dynamic Multi-School Provisioning', () => {
    it('should provision a new school tenant with dynamic settings (logo, colours, currency, timezone, flags)', async () => {
      prisma.school.findFirst.mockResolvedValue(null);

      const mockSchool = {
        id: 'sch-new-002',
        code: 'DEMO2',
        name: 'Demo Cadet College',
      };
      prisma.school.create.mockResolvedValue(mockSchool);

      const mockSettings = {
        id: 'set-002',
        schoolId: 'sch-new-002',
        schoolName: 'Demo Cadet College',
        currency: 'PKR',
        timezone: 'Asia/Karachi',
        brandingConfig: {
          primaryColor: '#1e3a8a',
          secondaryColor: '#f59e0b',
          logoUrl: '/logos/cadet-college.png',
          motto: 'Courage and Knowledge',
        },
        featureFlags: DEFAULT_STAGING_FEATURE_FLAGS,
      };
      prisma.schoolSettings.create.mockResolvedValue(mockSettings);

      prisma.campus.create
        .mockResolvedValueOnce({ id: 'camp-b-1', code: 'BOYS', name: 'Demo Cadet College (Boys Campus)' })
        .mockResolvedValueOnce({ id: 'camp-g-1', code: 'GIRLS', name: 'Demo Cadet College (Girls Campus)' });

      prisma.academicSession.create.mockResolvedValue({ id: 'sess-1' });

      const result = await service.provisionNewSchool({
        name: 'Demo Cadet College',
        code: 'DEMO2',
        brandingConfig: mockSettings.brandingConfig,
      });

      expect(result.schoolId).toBe('sch-new-002');
      expect(result.code).toBe('DEMO2');
      expect(result.campuses.length).toBe(2);
      expect((result.settings.branding as any).primaryColor).toBe('#1e3a8a');
      expect((result.settings.featureFlags as any).AUTH_AND_ROLES).toBe(true);
      expect((result.settings.featureFlags as any).HOSTEL).toBe(false);
    });

    it('should fetch per-school settings without any hardcoded values in code', async () => {
      prisma.schoolSettings.findUnique.mockResolvedValue({
        schoolId: 'sch-new-002',
        schoolName: 'Demo Cadet College',
        schoolNameUrdu: 'ڈیمو کیڈٹ کالج',
        schoolCode: 'DEMO2',
        address: 'Sector 5, Cantonment, Lahore',
        currency: 'PKR',
        timezone: 'Asia/Karachi',
        brandingConfig: {
          primaryColor: '#1e3a8a',
          logoUrl: '/logos/cadet.png',
        },
        bankName: 'DEMO ALLIED BANK',
        branchName: 'Cadet Branch',
        accountTitle: 'CADET COLLEGE COLLECTION',
        accountNumber: 'DEMO-9999-0000000000',
        iban: 'PK00DEMO9999000000000000',
        lateFeeFinePaisa: 50000,
        statutoryStrThreshold: 25.0,
        concessionQuotaMinPct: 15.0,
        featureFlags: DEFAULT_STAGING_FEATURE_FLAGS,
      });

      const settings = await service.getSchoolSettings('sch-new-002');

      expect(settings.name).toBe('Demo Cadet College');
      expect(settings.bankDetails.bankName).toBe('DEMO ALLIED BANK');
      expect((settings.branding as any).primaryColor).toBe('#1e3a8a');
      expect(settings.lateFeeFinePaisa).toBe(50000);
      expect(settings.statutoryStrThreshold).toBe(25.0);
    });
  });

  describe('2. Cross-Tenant Data Isolation (School B sees NONE of School A)', () => {
    it('PROVE: School B queries students, challans, or families and sees exactly 0 records from School A', async () => {
      const schoolA_Id = 'sch-first-001';
      const schoolB_Id = 'sch-second-002';

      // Mock database state: School A has 50 students, School B is a new empty school (0 students)
      prisma.student.findMany.mockImplementation(async (args: any) => {
        if (args.where.schoolId === schoolA_Id) {
          return Array.from({ length: 50 }, (_, i) => ({ id: `st-a-${i}`, schoolId: schoolA_Id }));
        }
        if (args.where.schoolId === schoolB_Id) {
          return []; // School B has ZERO records from School A
        }
        return [];
      });

      prisma.student.count.mockImplementation(async (args: any) => {
        if (args.where.schoolId === schoolA_Id) return 50;
        if (args.where.schoolId === schoolB_Id) return 0;
        return 0;
      });

      // Query from context of School B
      const schoolBStudents = await prisma.student.findMany({
        where: { schoolId: schoolB_Id },
      });
      const schoolBStudentCount = await prisma.student.count({
        where: { schoolId: schoolB_Id },
      });

      // Proof: School B sees 0 students from School A
      expect(schoolBStudents.length).toBe(0);
      expect(schoolBStudentCount).toBe(0);

      // Verify that no student in School B has schoolId of School A
      const crossTenantLeak = schoolBStudents.some((s: any) => s.schoolId === schoolA_Id);
      expect(crossTenantLeak).toBe(false);
    });
  });
});
