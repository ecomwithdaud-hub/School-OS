import { PrismaClient, CampusCode, GradeTier, RoleType, CampusScope } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Lahore Cantt Public High School (LCPHS)...');

  // 1. School
  const school = await prisma.school.upsert({
    where: { code: 'LCPHS' },
    update: {},
    create: {
      name: 'Lahore Cantt Public High School',
      code: 'LCPHS',
    },
  });
  console.log(`✓ School verified: ${school.name} (${school.id})`);

  // 2. Campuses
  const boysCampus = await prisma.campus.upsert({
    where: {
      schoolId_code: {
        schoolId: school.id,
        code: CampusCode.BOYS,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      code: CampusCode.BOYS,
      name: 'Boys Campus (Nishat Colony)',
      address: 'Nishat Colony, Lahore Cantt',
    },
  });

  const girlsCampus = await prisma.campus.upsert({
    where: {
      schoolId_code: {
        schoolId: school.id,
        code: CampusCode.GIRLS,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      code: CampusCode.GIRLS,
      name: 'Girls Campus (Nishat Colony)',
      address: 'Nishat Colony, Lahore Cantt',
    },
  });
  console.log(`✓ Campuses verified: Boys (${boysCampus.id}), Girls (${girlsCampus.id})`);

  // 3. Academic Session
  const sessionYear = '2026-2027';
  await prisma.academicSession.upsert({
    where: {
      campusId_sessionYear: {
        campusId: boysCampus.id,
        sessionYear,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      campusId: boysCampus.id,
      sessionYear,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2027-03-31'),
      isActive: true,
    },
  });

  await prisma.academicSession.upsert({
    where: {
      campusId_sessionYear: {
        campusId: girlsCampus.id,
        sessionYear,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      campusId: girlsCampus.id,
      sessionYear,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2027-03-31'),
      isActive: true,
    },
  });

  // 4. Standard Fee Heads
  const feeHeads = [
    { name: 'Tuition Fee', code: 'TUITION', isMandatory: true },
    { name: 'Laboratory Fee', code: 'LAB', isMandatory: false },
    { name: 'Examination Fee', code: 'EXAM', isMandatory: false },
    { name: 'Late Payment Fine', code: 'LATE_FINE', isMandatory: false },
  ];

  for (const fh of feeHeads) {
    await prisma.feeHead.upsert({
      where: {
        schoolId_code: {
          schoolId: school.id,
          code: fh.code,
        },
      },
      update: {},
      create: {
        schoolId: school.id,
        name: fh.name,
        code: fh.code,
        isMandatory: fh.isMandatory,
      },
    });
  }

  // 5. Standard Double-Entry Chart of Accounts
  const chartAccounts = [
    { code: '1010-CASH', name: 'Cash on Hand', type: 'ASSET' as const },
    { code: '1020-BANK', name: 'Main Bank Account', type: 'ASSET' as const },
    { code: '1200-RECEIVABLES', name: 'Fee Receivables', type: 'ASSET' as const },
    { code: '1300-STAFF-ADVANCES', name: 'Staff Salary Advances', type: 'ASSET' as const },
    { code: '2020-SALARIES-PAYABLE', name: 'Accrued Salaries Payable', type: 'LIABILITY' as const },
    { code: '4010-TUITION-REV', name: 'Tuition Revenue', type: 'REVENUE' as const },
    { code: '4020-LAB-REV', name: 'Lab Revenue', type: 'REVENUE' as const },
    { code: '4030-LATE-REV', name: 'Late Fee Revenue', type: 'REVENUE' as const },
    { code: '5010-SALARIES-EXP', name: 'Staff Salaries Expense', type: 'EXPENSE' as const },
    { code: '5020-ALLOWANCES-EXP', name: 'Staff Allowances Expense', type: 'EXPENSE' as const },
  ];

  for (const acc of chartAccounts) {
    await prisma.chartOfAccount.upsert({
      where: {
        schoolId_accountCode: {
          schoolId: school.id,
          accountCode: acc.code,
        },
      },
      update: {},
      create: {
        schoolId: school.id,
        accountCode: acc.code,
        name: acc.name,
        accountType: acc.type,
      },
    });
  }

  // 6. Seed Key Staff & Users
  const seedUsers = [
    {
      phone: '03000000001',
      role: RoleType.SUPER_ADMIN,
      scope: CampusScope.BOTH,
      campusId: null,
    },
    {
      phone: '03000000002',
      role: RoleType.PRINCIPAL,
      scope: CampusScope.BOTH,
      campusId: null,
    },
    {
      phone: '03000000003',
      role: RoleType.CAMPUS_ADMIN,
      scope: CampusScope.BOYS,
      campusId: boysCampus.id,
    },
    {
      phone: '03000000004',
      role: RoleType.CAMPUS_ADMIN,
      scope: CampusScope.GIRLS,
      campusId: girlsCampus.id,
    },
    {
      phone: '03000000005',
      role: RoleType.ACCOUNTS_OFFICER,
      scope: CampusScope.BOTH,
      campusId: null,
    },
    {
      phone: '03000000006',
      role: RoleType.TEACHER,
      scope: CampusScope.BOYS,
      campusId: boysCampus.id,
    },
    {
      phone: '03000000007',
      role: RoleType.TEACHER,
      scope: CampusScope.GIRLS,
      campusId: girlsCampus.id,
    },
    {
      phone: '03000000008',
      role: RoleType.SUPPORT_STAFF,
      scope: CampusScope.GIRLS,
      campusId: girlsCampus.id,
    },
    {
      phone: '03000000009',
      role: RoleType.GATE_GUARD,
      scope: CampusScope.BOYS,
      campusId: boysCampus.id,
    },
    {
      phone: '03000000010',
      role: RoleType.SUPPORT_STAFF,
      scope: CampusScope.BOYS,
      campusId: boysCampus.id,
    },
  ];

  for (const u of seedUsers) {
    const user = await prisma.user.upsert({
      where: {
        schoolId_phone: {
          schoolId: school.id,
          phone: u.phone,
        },
      },
      update: {},
      create: {
        schoolId: school.id,
        phone: u.phone,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_role_campusScope: {
          userId: user.id,
          role: u.role,
          campusScope: u.scope,
        },
      },
      update: {},
      create: {
        userId: user.id,
        role: u.role,
        campusScope: u.scope,
        campusId: u.campusId,
      },
    });
  }

  // 7. Biometric Devices
  await prisma.biometricDevice.upsert({
    where: { id: 'bbbbbbbb-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: 'bbbbbbbb-1111-1111-1111-111111111111',
      schoolId: school.id,
      campusId: boysCampus.id,
      deviceName: 'Boys Main Gate - ZK Biometric',
      deviceModel: 'ZK-K40-Pro',
      deviceIp: '192.168.10.50',
      location: 'Boys Campus Main Gate',
      isActive: true,
    },
  });

  await prisma.biometricDevice.upsert({
    where: { id: 'bbbbbbbb-2222-2222-2222-222222222222' },
    update: {},
    create: {
      id: 'bbbbbbbb-2222-2222-2222-222222222222',
      schoolId: school.id,
      campusId: girlsCampus.id,
      deviceName: 'Girls Admin - Hikvision Terminal',
      deviceModel: 'DS-K1T341AMF',
      deviceIp: '192.168.20.50',
      location: 'Girls Campus Reception',
      isActive: true,
    },
  });

  console.log('✓ LCPHS seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
