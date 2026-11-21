import {
  PrismaClient,
  CampusCode,
  GradeTier,
  RoleType,
  CampusScope,
  MatricStream,
  StudentGender,
  ChallanState,
  PaymentChannel,
  VerificationStatus,
  AttendanceMark,
  StaffCategory,
  StaffContractType,
  StaffStatus,
  GuardianRelation,
} from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('CRITICAL: Seed execution rejected in production environment!');
    process.exit(1);
  }

  console.log('--- Starting School OS Idempotent Demo Seed ---');

  const defaultPasswordHash = await argon2.hash('DemoPassword123!');

  // 1. School
  const school = await prisma.school.upsert({
    where: { code: 'DEMO' },
    update: {},
    create: {
      name: 'Demo Public High School',
      code: 'DEMO',
    },
  });
  console.log(`✓ School verified: ${school.name} (${school.id})`);

  // 1b. School Settings (Configurable per-school branding, bank details, and ratios)
  await prisma.schoolSettings.upsert({
    where: { schoolId: school.id },
    update: {},
    create: {
      schoolId: school.id,
      schoolName: 'Demo Public High School',
      schoolCode: 'DEMO',
      address: 'Plot 10, Sector B, Demo City',
      brandingConfig: {
        motto: 'Striving for Academic and Moral Excellence',
        logoUrl: '/images/demo-logo.png',
        primaryColor: '#005a9c',
        secondaryColor: '#f4b400',
      },
      statutoryStrThreshold: 35,
      concessionQuotaMinPct: 10,
      complianceTargetRatios: {
        playgroupMaxClassSize: 20,
        primaryMaxClassSize: 30,
        middleMaxClassSize: 35,
        highMaxClassSize: 35,
        studentTeacherRatio: 25,
        playgroundSqFtPerStudent: 15,
      },
      facilityNames: [
        'Physics Laboratory',
        'Chemistry Laboratory',
        'Computer IT Center',
        'Library & Reading Hall',
        'Sports Gymnasium',
        'First Aid Dispensary',
      ],
      routeNames: [
        'Route 1 - Demo North',
        'Route 2 - Demo South',
        'Route 3 - City Central',
      ],
      bankName: 'Fake Demo Islamic Bank',
      accountTitle: 'Demo Public High School Fee Collection',
      accountNumber: '0000-0000000000',
      iban: 'PK00FAKB0000000000000000',
      branchName: 'Demo Civic Center Branch',
      inspectorTitle: 'Director of Education (Demo Cantt)',
    },
  });
  console.log('✓ SchoolSettings populated with fake demo values');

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
      name: 'Demo School - Boys Campus',
      address: 'Plot 10, Sector B, Demo City',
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
      name: 'Demo School - Girls Campus',
      address: 'Plot 12, Sector G, Demo City',
    },
  });
  console.log(`✓ Campuses verified: Boys (${boysCampus.id}), Girls (${girlsCampus.id})`);

  // 3. Academic Sessions
  const sessionYear = '2026-2027';
  const boysSession = await prisma.academicSession.upsert({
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

  const girlsSession = await prisma.academicSession.upsert({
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
  console.log('✓ Academic sessions verified for Boys & Girls');

  // 4. Standard Fee Heads
  const feeHeadsData = [
    { name: 'Tuition Fee', code: 'TUITION', isMandatory: true },
    { name: 'Laboratory Fee', code: 'LAB', isMandatory: false },
    { name: 'Examination Fee', code: 'EXAM', isMandatory: false },
    { name: 'Computer Lab Fee', code: 'COMP_LAB', isMandatory: false },
    { name: 'Admission Fee', code: 'ADMISSION', isMandatory: false },
    { name: 'Security Deposit', code: 'SECURITY', isMandatory: false },
    { name: 'Late Payment Fine', code: 'LATE_FINE', isMandatory: false },
  ];

  const feeHeadMap: Record<string, string> = {};
  for (const fh of feeHeadsData) {
    const head = await prisma.feeHead.upsert({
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
    feeHeadMap[fh.code] = head.id;
  }
  console.log('✓ Standard Fee Heads initialized');

  // 5. Chart of Accounts
  const chartAccounts = [
    { code: '1010-CASH', name: 'Cash on Hand', type: 'ASSET' as const },
    { code: '1020-BANK', name: 'Main Bank Account', type: 'ASSET' as const },
    { code: '1200-RECEIVABLES', name: 'Fee Receivables', type: 'ASSET' as const },
    { code: '1300-STAFF-ADVANCES', name: 'Staff Salary Advances', type: 'ASSET' as const },
    { code: '2020-SALARIES-PAYABLE', name: 'Accrued Salaries Payable', type: 'LIABILITY' as const },
    { code: '4010-TUITION-REV', name: 'Tuition Revenue', type: 'REVENUE' as const },
    { code: '4020-LAB-REV', name: 'Lab Revenue', type: 'REVENUE' as const },
    { code: '4030-LATE-REV', name: 'Late Fee Revenue', type: 'REVENUE' as const },
    { code: '4040-LIBRARY-FINES', name: 'Library Fines Revenue', type: 'REVENUE' as const },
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
  console.log('✓ Chart of Accounts initialized');

  // 6. 13 Grades with Sections across both campuses
  const tiers: GradeTier[] = [
    GradeTier.PG,
    GradeTier.NUR,
    GradeTier.PREP,
    GradeTier.G1,
    GradeTier.G2,
    GradeTier.G3,
    GradeTier.G4,
    GradeTier.G5,
    GradeTier.G6,
    GradeTier.G7,
    GradeTier.G8,
    GradeTier.G9,
    GradeTier.G10,
  ];

  const boysSectionMap: Record<string, string> = {};
  const girlsSectionMap: Record<string, string> = {};

  for (const tier of tiers) {
    // Boys Section A
    const bSecA = await prisma.section.upsert({
      where: {
        campusId_gradeTier_name: {
          campusId: boysCampus.id,
          gradeTier: tier,
          name: 'A',
        },
      },
      update: {},
      create: {
        campusId: boysCampus.id,
        gradeTier: tier,
        name: 'A',
        stream: (tier === GradeTier.G9 || tier === GradeTier.G10) ? MatricStream.BIO : null,
      },
    });
    boysSectionMap[`${tier}-A`] = bSecA.id;

    // Boys Section B for G9, G10
    if (tier === GradeTier.G9 || tier === GradeTier.G10) {
      const bSecB = await prisma.section.upsert({
        where: {
          campusId_gradeTier_name: {
            campusId: boysCampus.id,
            gradeTier: tier,
            name: 'B',
          },
        },
        update: {},
        create: {
          campusId: boysCampus.id,
          gradeTier: tier,
          name: 'B',
          stream: MatricStream.COMP,
        },
      });
      boysSectionMap[`${tier}-B`] = bSecB.id;
    }

    // Girls Section A
    const gSecA = await prisma.section.upsert({
      where: {
        campusId_gradeTier_name: {
          campusId: girlsCampus.id,
          gradeTier: tier,
          name: 'A',
        },
      },
      update: {},
      create: {
        campusId: girlsCampus.id,
        gradeTier: tier,
        name: 'A',
        stream: (tier === GradeTier.G9 || tier === GradeTier.G10) ? MatricStream.BIO : null,
      },
    });
    girlsSectionMap[`${tier}-A`] = gSecA.id;

    // Girls Section B for G9, G10
    if (tier === GradeTier.G9 || tier === GradeTier.G10) {
      const gSecB = await prisma.section.upsert({
        where: {
          campusId_gradeTier_name: {
            campusId: girlsCampus.id,
            gradeTier: tier,
            name: 'B',
          },
        },
        update: {},
        create: {
          campusId: girlsCampus.id,
          gradeTier: tier,
          name: 'B',
          stream: MatricStream.ARTS,
        },
      });
      girlsSectionMap[`${tier}-B`] = gSecB.id;
    }
  }
  console.log('✓ 13 Grades & Sections initialized for Boys and Girls');

  // 7. Seed 21 Standard Roles (1 Login per role)
  const roleLogins: { phone: string; role: RoleType; scope: CampusScope; campusId: string | null; label: string }[] = [
    { phone: '03000000001', role: RoleType.SUPER_ADMIN, scope: CampusScope.BOTH, campusId: null, label: 'Super Admin' },
    { phone: '03000000002', role: RoleType.PRINCIPAL, scope: CampusScope.BOTH, campusId: null, label: 'Principal' },
    { phone: '03000000003', role: RoleType.CAMPUS_ADMIN, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Boys Campus Admin' },
    { phone: '03000000004', role: RoleType.CAMPUS_ADMIN, scope: CampusScope.GIRLS, campusId: girlsCampus.id, label: 'Girls Campus Admin' },
    { phone: '03000000005', role: RoleType.ACCOUNTS_OFFICER, scope: CampusScope.BOTH, campusId: null, label: 'Accounts Officer' },
    { phone: '03000000006', role: RoleType.TEACHER, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Boys Senior Teacher' },
    { phone: '03000000007', role: RoleType.TEACHER, scope: CampusScope.GIRLS, campusId: girlsCampus.id, label: 'Girls Senior Teacher' },
    { phone: '03000000008', role: RoleType.PARENT, scope: CampusScope.BOTH, campusId: null, label: 'Parent (Cross-Campus Family 1)' },
    { phone: '03000000009', role: RoleType.GATE_GUARD, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Boys Gate Guard' },
    { phone: '03000000010', role: RoleType.SUPPORT_STAFF, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Boys Support Staff' },
    { phone: '03000000011', role: RoleType.LIBRARIAN, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Boys Librarian' },
    { phone: '03000000012', role: RoleType.HOSTEL_WARDEN, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Hostel Warden' },
    { phone: '03000000013', role: RoleType.TRANSPORT_MANAGER, scope: CampusScope.BOTH, campusId: null, label: 'Transport Manager' },
    { phone: '03000000014', role: RoleType.ADMISSIONS_OFFICER, scope: CampusScope.BOTH, campusId: null, label: 'Admissions Officer' },
    { phone: '03000000015', role: RoleType.ALUMNI_OFFICER, scope: CampusScope.BOTH, campusId: null, label: 'Alumni Officer' },
    { phone: '03000000016', role: RoleType.STUDENT, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Senior Student (Grade 10)' },
    { phone: '03000000017', role: RoleType.BOARD_MEMBER, scope: CampusScope.BOTH, campusId: null, label: 'Board of Governors' },
    { phone: '03000000018', role: RoleType.VICE_PRINCIPAL, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Vice Principal' },
    { phone: '03000000019', role: RoleType.ACADEMIC_COORDINATOR, scope: CampusScope.BOTH, campusId: null, label: 'Academic Coordinator' },
    { phone: '03000000020', role: RoleType.ESTATE_MANAGER, scope: CampusScope.BOTH, campusId: null, label: 'Estate & Facilities Manager' },
    { phone: '03000000021', role: RoleType.DRIVER, scope: CampusScope.BOYS, campusId: boysCampus.id, label: 'Fleet Bus Driver' },
  ];

  const userMap: Record<string, string> = {};

  for (const rl of roleLogins) {
    const user = await prisma.user.upsert({
      where: {
        schoolId_phone: {
          schoolId: school.id,
          phone: rl.phone,
        },
      },
      update: {
        passwordHash: defaultPasswordHash,
      },
      create: {
        schoolId: school.id,
        phone: rl.phone,
        passwordHash: defaultPasswordHash,
      },
    });
    userMap[rl.role] = user.id;

    await prisma.userRole.upsert({
      where: {
        userId_role_campusScope: {
          userId: user.id,
          role: rl.role,
          campusScope: rl.scope,
        },
      },
      update: {},
      create: {
        userId: user.id,
        role: rl.role,
        campusScope: rl.scope,
        campusId: rl.campusId,
      },
    });
  }
  console.log('✓ 21 Role Accounts created with credentials');

  // 8. Teachers and Staff Profiles (10 Teachers + Guard + Support)
  const teacherUsers = [
    { name: 'Demo Teacher 01', code: 'TCH-B-01', campusId: boysCampus.id, dept: 'Science' },
    { name: 'Demo Teacher 02', code: 'TCH-B-02', campusId: boysCampus.id, dept: 'Mathematics' },
    { name: 'Demo Teacher 03', code: 'TCH-B-03', campusId: boysCampus.id, dept: 'English' },
    { name: 'Demo Teacher 04', code: 'TCH-B-04', campusId: boysCampus.id, dept: 'Urdu' },
    { name: 'Demo Teacher 05', code: 'TCH-B-05', campusId: boysCampus.id, dept: 'Islamiyat' },
    { name: 'Demo Teacher 06', code: 'TCH-G-06', campusId: girlsCampus.id, dept: 'Science' },
    { name: 'Demo Teacher 07', code: 'TCH-G-07', campusId: girlsCampus.id, dept: 'Mathematics' },
    { name: 'Demo Teacher 08', code: 'TCH-G-08', campusId: girlsCampus.id, dept: 'English' },
    { name: 'Demo Teacher 09', code: 'TCH-G-09', campusId: girlsCampus.id, dept: 'Social Studies' },
    { name: 'Demo Teacher 10', code: 'TCH-G-10', campusId: girlsCampus.id, dept: 'Arts' },
  ];

  const teacherProfileIds: string[] = [];

  for (let i = 0; i < teacherUsers.length; i++) {
    const t = teacherUsers[i];
    const phone = `031100000${String(i + 1).padStart(2, '0')}`;
    const tUser = await prisma.user.upsert({
      where: { schoolId_phone: { schoolId: school.id, phone } },
      update: { passwordHash: defaultPasswordHash },
      create: { schoolId: school.id, phone, passwordHash: defaultPasswordHash },
    });

    await prisma.userRole.upsert({
      where: {
        userId_role_campusScope: {
          userId: tUser.id,
          role: RoleType.TEACHER,
          campusScope: t.campusId === boysCampus.id ? CampusScope.BOYS : CampusScope.GIRLS,
        },
      },
      update: {},
      create: {
        userId: tUser.id,
        role: RoleType.TEACHER,
        campusScope: t.campusId === boysCampus.id ? CampusScope.BOYS : CampusScope.GIRLS,
        campusId: t.campusId,
      },
    });

    const profile = await prisma.staffProfile.upsert({
      where: { employeeCode: t.code },
      update: {},
      create: {
        userId: tUser.id,
        campusId: t.campusId,
        employeeCode: t.code,
        fullName: t.name,
        designation: 'Senior Teacher',
        department: t.dept,
        cnic: `00000-0000000-${String(i + 1).padStart(2, '0')}`,
        category: StaffCategory.TEACHING,
        contractType: StaffContractType.PERMANENT,
        status: StaffStatus.ACTIVE,
        baseSalary: BigInt(6500000), // Rs. 65,000 in Paisa
      },
    });
    teacherProfileIds.push(profile.id);
  }
  console.log('✓ 10 Demo Teachers and StaffProfiles seeded');

  // 9. Families (6+ Families, including 2 cross-campus sibling families)
  const familiesData = [
    { code: 'FAM-DEMO-001', notes: 'Cross-campus sibling family (Brother in Boys G9, Sister in Girls G7)' },
    { code: 'FAM-DEMO-002', notes: 'Cross-campus sibling family (Brother in Boys G5, Sister in Girls G3)' },
    { code: 'FAM-DEMO-003', notes: 'Single-campus Boys family (Two brothers in G10 and G8)' },
    { code: 'FAM-DEMO-004', notes: 'Single-campus Girls family (Two sisters in G10 and G6)' },
    { code: 'FAM-DEMO-005', notes: 'Single-campus Boys family' },
    { code: 'FAM-DEMO-006', notes: 'Single-campus Girls family' },
  ];

  const familyMap: Record<string, string> = {};
  for (const f of familiesData) {
    const fam = await prisma.family.upsert({
      where: { familyCode: f.code },
      update: {},
      create: {
        schoolId: school.id,
        familyCode: f.code,
        notes: f.notes,
      },
    });
    familyMap[f.code] = fam.id;
  }

  // Link Parent 03000000008 to FAM-DEMO-001 Guardian
  const parentUserId = userMap[RoleType.PARENT];
  if (parentUserId) {
    await prisma.guardian.upsert({
      where: { userId: parentUserId },
      update: {},
      create: {
        familyId: familyMap['FAM-DEMO-001'],
        userId: parentUserId,
        relation: GuardianRelation.FATHER,
        isPrimary: true,
        canPickup: true,
        canViewFees: true,
        cnic: '00000-0000000-01',
      },
    });
  }

  // Create additional families up to 30 for the ~50 students
  for (let i = 7; i <= 30; i++) {
    const fCode = `FAM-DEMO-${String(i).padStart(3, '0')}`;
    const fam = await prisma.family.upsert({
      where: { familyCode: fCode },
      update: {},
      create: {
        schoolId: school.id,
        familyCode: fCode,
        notes: `Demo family ${i}`,
      },
    });
    familyMap[fCode] = fam.id;
  }
  console.log('✓ 30 Demo Families initialized (including 2 Cross-Campus families)');

  // 10. ~50 Demo Students (Distributed across grades and campuses)
  const studentEnrollments: { enrollmentId: string; studentId: string; campusId: string; familyId: string }[] = [];

  for (let i = 1; i <= 50; i++) {
    const isBoys = i % 2 !== 0; // Odd = Boys, Even = Girls
    const studentNumStr = String(i).padStart(2, '0');
    const admissionNo = isBoys ? `DEMO-BC-2026-${String(100 + i)}` : `DEMO-GC-2026-${String(100 + i)}`;
    const campusId = isBoys ? boysCampus.id : girlsCampus.id;
    const session = isBoys ? boysSession : girlsSession;

    // Sibling assignment
    let fCode = `FAM-DEMO-${String(Math.min(30, Math.ceil(i / 2))).padStart(3, '0')}`;
    if (i === 1) fCode = 'FAM-DEMO-001'; // Student 01 (Boys G9)
    if (i === 2) fCode = 'FAM-DEMO-001'; // Student 02 (Girls G7) -> Cross Campus Sibling!
    if (i === 3) fCode = 'FAM-DEMO-002'; // Student 03 (Boys G5)
    if (i === 4) fCode = 'FAM-DEMO-002'; // Student 04 (Girls G3) -> Cross Campus Sibling!

    const student = await prisma.student.upsert({
      where: {
        schoolId_admissionNo: {
          schoolId: school.id,
          admissionNo,
        },
      },
      update: {},
      create: {
        schoolId: school.id,
        familyId: familyMap[fCode],
        admissionNo,
        fullName: `Demo Student ${studentNumStr}`,
        dateOfBirth: new Date(`201${Math.min(9, Math.floor(i / 6))}-05-15`),
        gender: isBoys ? StudentGender.MALE : StudentGender.FEMALE,
        bFormNo: `00000-0000000-${studentNumStr}`,
        bloodGroup: 'B+',
      },
    });

    // Assign section
    const tierIndex = (i - 1) % tiers.length;
    const tier = tiers[tierIndex];
    const sectionId = isBoys ? boysSectionMap[`${tier}-A`] : girlsSectionMap[`${tier}-A`];

    const enrollment = await prisma.enrollment.upsert({
      where: {
        studentId_academicSessionId_status: {
          studentId: student.id,
          academicSessionId: session.id,
          status: 'ACTIVE',
        },
      },
      update: {},
      create: {
        studentId: student.id,
        academicSessionId: session.id,
        sectionId,
        rollNo: String(i).padStart(2, '0'),
        startDate: new Date('2026-04-01'),
      },
    });

    studentEnrollments.push({
      enrollmentId: enrollment.id,
      studentId: student.id,
      campusId,
      familyId: familyMap[fCode],
    });
  }
  console.log('✓ 50 Demo Students and Enrollments seeded');

  // 11. Week of Attendance (Past 5 school weekdays)
  const weekdays = [
    new Date('2026-11-17'),
    new Date('2026-11-18'),
    new Date('2026-11-19'),
    new Date('2026-11-20'),
    new Date('2026-11-21'),
  ];

  let attCount = 0;
  for (const enr of studentEnrollments.slice(0, 20)) {
    for (let dIdx = 0; dIdx < weekdays.length; dIdx++) {
      const date = weekdays[dIdx];
      // Deterministic pseudo-random status
      const marks = [AttendanceMark.PRESENT, AttendanceMark.PRESENT, AttendanceMark.PRESENT, AttendanceMark.LATE, AttendanceMark.ABSENT];
      const status = marks[(enr.enrollmentId.charCodeAt(0) + dIdx) % marks.length];
      const clientEventId = `00000000-0000-4000-8000-${String(attCount + 1).padStart(12, '0')}`;

      await prisma.studentAttendance.upsert({
        where: {
          enrollmentId_date: {
            enrollmentId: enr.enrollmentId,
            date,
          },
        },
        update: {},
        create: {
          enrollmentId: enr.enrollmentId,
          date,
          status,
          markedByUserId: userMap[RoleType.TEACHER],
          deviceTime: new Date(date.getTime() + 8 * 60 * 60 * 1000), // 08:00 AM
          clientEventId,
          remarks: status === AttendanceMark.LATE ? 'Arrived 10 mins late' : null,
        },
      });
      attCount++;
    }
  }
  console.log(`✓ Attendance records seeded for past school week (${attCount} records)`);

  // 12. Fee Challans in Multiple Lifecycle States
  // Challan 1: PAID (Student 1)
  const chl1 = await prisma.challan.upsert({
    where: { schoolId_challanNo: { schoolId: school.id, challanNo: 'CHL-2026-00001' } },
    update: {},
    create: {
      schoolId: school.id,
      campusId: boysCampus.id,
      familyId: studentEnrollments[0].familyId,
      studentId: studentEnrollments[0].studentId,
      challanNo: 'CHL-2026-00001',
      billingMonth: '2026-11',
      dueDate: new Date('2026-11-10'),
      totalAmountPaisa: BigInt(850000), // Rs. 8,500
      status: ChallanState.PAID,
    },
  });

  await prisma.payment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      challanId: chl1.id,
      amountPaisa: BigInt(850000),
      channel: PaymentChannel.BANK_TRANSFER,
      referenceNo: 'INTERNAL-REF-2026-0001',
      status: VerificationStatus.VERIFIED,
      verifiedByUserId: userMap[RoleType.ACCOUNTS_OFFICER],
    },
  });

  // Challan 2: PARTIAL (Student 2)
  const chl2 = await prisma.challan.upsert({
    where: { schoolId_challanNo: { schoolId: school.id, challanNo: 'CHL-2026-00002' } },
    update: {},
    create: {
      schoolId: school.id,
      campusId: girlsCampus.id,
      familyId: studentEnrollments[1].familyId,
      studentId: studentEnrollments[1].studentId,
      challanNo: 'CHL-2026-00002',
      billingMonth: '2026-11',
      dueDate: new Date('2026-11-10'),
      totalAmountPaisa: BigInt(850000),
      status: ChallanState.PARTIAL,
    },
  });

  await prisma.payment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      challanId: chl2.id,
      amountPaisa: BigInt(400000), // Rs. 4,000 partial payment
      channel: PaymentChannel.CASH,
      referenceNo: 'INTERNAL-REF-2026-0002',
      status: VerificationStatus.VERIFIED,
      verifiedByUserId: userMap[RoleType.ACCOUNTS_OFFICER],
    },
  });

  // Challan 3: OVERDUE (Student 3)
  await prisma.challan.upsert({
    where: { schoolId_challanNo: { schoolId: school.id, challanNo: 'CHL-2026-00003' } },
    update: {},
    create: {
      schoolId: school.id,
      campusId: boysCampus.id,
      familyId: studentEnrollments[2].familyId,
      studentId: studentEnrollments[2].studentId,
      challanNo: 'CHL-2026-00003',
      billingMonth: '2026-11',
      dueDate: new Date('2026-11-10'),
      totalAmountPaisa: BigInt(850000),
      status: ChallanState.OVERDUE,
    },
  });

  // Challan 4: ISSUED with PENDING_VERIFY payment proof (Student 4)
  const chl4 = await prisma.challan.upsert({
    where: { schoolId_challanNo: { schoolId: school.id, challanNo: 'CHL-2026-00004' } },
    update: {},
    create: {
      schoolId: school.id,
      campusId: girlsCampus.id,
      familyId: studentEnrollments[3].familyId,
      studentId: studentEnrollments[3].studentId,
      challanNo: 'CHL-2026-00004',
      billingMonth: '2026-11',
      dueDate: new Date('2026-11-30'),
      totalAmountPaisa: BigInt(850000),
      status: ChallanState.ISSUED,
    },
  });

  await prisma.payment.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      challanId: chl4.id,
      amountPaisa: BigInt(850000),
      channel: PaymentChannel.BANK_TRANSFER,
      referenceNo: 'INTERNAL-REF-PROOF-9871',
      proofDocumentKey: 'proofs/2026-11/deposit_slip_demo_4.png',
      status: VerificationStatus.PENDING_VERIFY,
    },
  });

  // Challan 5: ISSUED unpaid (Student 5)
  await prisma.challan.upsert({
    where: { schoolId_challanNo: { schoolId: school.id, challanNo: 'CHL-2026-00005' } },
    update: {},
    create: {
      schoolId: school.id,
      campusId: boysCampus.id,
      familyId: studentEnrollments[4].familyId,
      studentId: studentEnrollments[4].studentId,
      challanNo: 'CHL-2026-00005',
      billingMonth: '2026-11',
      dueDate: new Date('2026-11-30'),
      totalAmountPaisa: BigInt(850000),
      status: ChallanState.ISSUED,
    },
  });
  console.log('✓ Fee Challans seeded in all states (PAID, PARTIAL, OVERDUE, ISSUED, PENDING_VERIFY)');

  // 13. Biometric Terminals
  await prisma.biometricDevice.upsert({
    where: { id: 'bbbbbbbb-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: 'bbbbbbbb-1111-1111-1111-111111111111',
      schoolId: school.id,
      campusId: boysCampus.id,
      deviceName: 'Boys Main Gate - Demo Biometric',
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
      deviceName: 'Girls Admin - Demo Terminal',
      deviceModel: 'DS-K1T341AMF',
      deviceIp: '192.168.20.50',
      location: 'Girls Campus Reception',
      isActive: true,
    },
  });
  console.log('✓ Biometric Devices verified');

  console.log('--- School OS Demo Seed Complete and Verified! ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
