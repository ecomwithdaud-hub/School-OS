import { PrismaClient } from '@/generated/prisma';
import { buildPaymentLink } from '@/lib/payments';
import fs from 'fs';
import path from 'path';

function resolveDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (envUrl && !process.env.NETLIFY) {
    // Prisma resolves a relative file: URL against the schema folder, not the
    // working directory, so "file:./prisma/dev.db" from .env.example looks for
    // apps/web/prisma/prisma/dev.db and fails with error code 14. Resolve any
    // relative file: URL to an absolute path first.
    if (envUrl.startsWith('file:')) {
      const rawPath = envUrl.slice('file:'.length);
      if (!path.isAbsolute(rawPath)) {
        const bases = [process.cwd(), path.join(process.cwd(), 'apps', 'web')];
        for (const base of bases) {
          const abs = path.resolve(base, rawPath);
          if (fs.existsSync(abs)) return `file:${abs}`;
        }
        return `file:${path.resolve(process.cwd(), rawPath)}`;
      }
    }
    return envUrl;
  }

  // On Netlify / read-only serverless, copy bundled dev.db to /tmp so writes succeed
  const candidates = [
    path.join(process.cwd(), 'prisma', 'dev.db'),
    path.join(process.cwd(), 'apps', 'web', 'prisma', 'dev.db'),
  ];
  const bundledDb = candidates.find((p) => fs.existsSync(p));

  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDb = '/tmp/school-os.db';
    if (!fs.existsSync(tmpDb) && bundledDb) {
      try {
        fs.copyFileSync(bundledDb, tmpDb);
      } catch {
        // Ignore copy error; Prisma will create if needed
      }
    }
    return `file:${tmpDb}`;
  }

  if (bundledDb) {
    return `file:${bundledDb}`;
  }
  return `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  seededPromise: Promise<void> | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatabaseUrl(),
      },
    },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function ensureSeeded(): Promise<void> {
  if (!globalForPrisma.seededPromise) {
    globalForPrisma.seededPromise = runSeedIfEmpty().catch((err) => {
      globalForPrisma.seededPromise = undefined;
      console.error('[Seed Error]', err);
    });
  }
  return globalForPrisma.seededPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const count = await prisma.student.count();
  if (count > 0) return;

  const today = new Date().toISOString().split('T')[0];

  const studentsData = [
    {
      admissionNo: 'GVS-ADM-001',
      rollNo: '101',
      studentName: 'Ahmed Raza',
      className: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2015-04-12',
      parentName: 'Muhammad Raza',
      parentWhatsapp: '+923001234210',
      address: 'House 14, Street 5, DHA Phase 5, Lahore',
      status: 'Active',
    },
    {
      admissionNo: 'GVS-ADM-002',
      rollNo: '102',
      studentName: 'Ayesha Khan',
      className: '5-A',
      section: 'A',
      gender: 'Female',
      dateOfBirth: '2015-08-23',
      parentName: 'Saima Khan',
      parentWhatsapp: '+923001234211',
      address: 'House 22, Block B, Model Town, Lahore',
      status: 'Active',
    },
    {
      admissionNo: 'GVS-ADM-003',
      rollNo: '103',
      studentName: 'Bilal Hussain',
      className: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2015-01-19',
      parentName: 'Hussain Ahmed',
      parentWhatsapp: '+923001234212',
      address: 'House 88, Street 10, Gulberg III, Lahore',
      status: 'Active',
    },
    {
      admissionNo: 'GVS-ADM-004',
      rollNo: '104',
      studentName: 'Fatima Zahra',
      className: '5-A',
      section: 'A',
      gender: 'Female',
      dateOfBirth: '2015-11-03',
      parentName: 'Rabia Zahra',
      parentWhatsapp: '+923001234213',
      address: 'Flat 9, Lakeview Apartments, Gulberg, Lahore',
      status: 'Active',
    },
    {
      admissionNo: 'GVS-ADM-005',
      rollNo: '105',
      studentName: 'Usman Ali',
      className: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2015-06-27',
      parentName: 'Imran Ali',
      parentWhatsapp: '+923001234214',
      address: 'House 45, Palm Street, DHA Phase 4, Lahore',
      status: 'Active',
    },
    {
      admissionNo: 'ADM-001',
      rollNo: '1',
      studentName: 'Kainat Fatima',
      className: 'PREP - YELLOW',
      section: 'Yellow',
      gender: 'Female',
      dateOfBirth: '2021-08-14',
      parentName: 'Furqan Ali',
      parentWhatsapp: '+923009876543',
      address: 'Model Town, Lahore',
      status: 'Active',
    },
  ];

  const createdStudents: Array<{ id: string; rollNo: string; studentName: string; className: string; dateOfBirth: string; parentName: string; parentWhatsapp: string }> = [];
  for (const s of studentsData) {
    const created = await prisma.student.create({ data: s });
    createdStudents.push(created);
  }

  // Fee Structures
  await prisma.feeStructure.createMany({
    data: [
      { className: '5-A', feeType: 'Monthly Tuition', amount: 2500, frequency: 'Monthly' },
      { className: '5-A', feeType: 'Exam Fee', amount: 1200, frequency: 'Term' },
      { className: '5-A', feeType: 'Admission Fee', amount: 5000, frequency: 'One-Time' },
      { className: 'PREP - YELLOW', feeType: 'Monthly Tuition', amount: 3000, frequency: 'Monthly' },
    ],
  });

  // Fee Invoices
  const ahmed = createdStudents[0];
  const ayesha = createdStudents[1];
  const bilal = createdStudents[2];
  const kainat = createdStudents[5];

  // The link stored on a seeded invoice: this portal's pay page, where the
  // parent picks JazzCash, Easypaisa or bank transfer.
  const makePaymentLink = (invNo: string) => buildPaymentLink(invNo);

  await prisma.feeInvoice.createMany({
    data: [
      {
        invoiceNumber: 'INV-GVS-2026-001',
        studentId: ahmed.id,
        studentName: ahmed.studentName,
        className: ahmed.className,
        rollNo: ahmed.rollNo,
        parentName: ahmed.parentName,
        parentWhatsapp: ahmed.parentWhatsapp,
        month: 'December 2026',
        feeType: 'Monthly Tuition',
        amount: 2500,
        dueDate: '2026-12-10',
        status: 'Pending',
        paymentLink: makePaymentLink('INV-GVS-2026-001'),
      },
      {
        invoiceNumber: 'INV-GVS-2026-002',
        studentId: ayesha.id,
        studentName: ayesha.studentName,
        className: ayesha.className,
        rollNo: ayesha.rollNo,
        parentName: ayesha.parentName,
        parentWhatsapp: ayesha.parentWhatsapp,
        month: 'November 2026',
        feeType: 'Monthly Tuition',
        amount: 2500,
        dueDate: '2026-11-10',
        status: 'Overdue',
        paymentLink: makePaymentLink('INV-GVS-2026-002'),
      },
      {
        invoiceNumber: 'INV-GVS-2026-003',
        studentId: bilal.id,
        studentName: bilal.studentName,
        className: bilal.className,
        rollNo: bilal.rollNo,
        parentName: bilal.parentName,
        parentWhatsapp: bilal.parentWhatsapp,
        month: 'November 2026',
        feeType: 'Monthly Tuition',
        amount: 2500,
        dueDate: '2026-11-10',
        status: 'Paid',
        paymentLink: makePaymentLink('INV-GVS-2026-003'),
        paidAt: '2026-11-08T10:15:00.000Z',
        paymentMode: 'JAZZCASH',
        transactionRef: 'JC4829103847',
        receiptNumber: 'RCP-GVS-003',
      },
      {
        invoiceNumber: 'TRP-2026-0912',
        studentId: kainat.id,
        studentName: kainat.studentName,
        className: kainat.className,
        rollNo: kainat.rollNo,
        parentName: kainat.parentName,
        parentWhatsapp: kainat.parentWhatsapp,
        month: 'November 2026',
        feeType: 'Monthly Tuition',
        amount: 3000,
        dueDate: '2026-11-25',
        status: 'Pending',
        paymentLink: makePaymentLink('TRP-2026-0912'),
      },
    ],
  });

  // Finance Ledger (Income & Expenses)
  await prisma.financeTransaction.createMany({
    data: [
      {
        type: 'INCOME',
        title: 'Book Fair & Uniform Sales',
        category: 'Miscellaneous',
        amount: 4500,
        date: today,
        notes: 'Term 1 uniform distribution',
      },
      {
        type: 'EXPENSE',
        title: 'Campus Electricity & Generator Fuel',
        category: 'Utilities',
        amount: 1200,
        date: today,
        notes: 'Monthly campus utility bill',
      },
    ],
  });

  // Attendance for today
  await prisma.attendanceRecord.createMany({
    data: [
      {
        date: today,
        className: '5-A',
        studentId: ahmed.id,
        studentName: ahmed.studentName,
        rollNo: ahmed.rollNo,
        parentName: ahmed.parentName,
        parentWhatsapp: ahmed.parentWhatsapp,
        status: 'Present',
        alertSent: false,
      },
      {
        date: today,
        className: '5-A',
        studentId: ayesha.id,
        studentName: ayesha.studentName,
        rollNo: ayesha.rollNo,
        parentName: ayesha.parentName,
        parentWhatsapp: ayesha.parentWhatsapp,
        status: 'Present',
        alertSent: false,
      },
      {
        date: today,
        className: '5-A',
        studentId: bilal.id,
        studentName: bilal.studentName,
        rollNo: bilal.rollNo,
        parentName: bilal.parentName,
        parentWhatsapp: bilal.parentWhatsapp,
        status: 'Absent',
        alertSent: true,
        alertSentAt: new Date().toISOString(),
      },
      {
        date: today,
        className: 'PREP - YELLOW',
        studentId: kainat.id,
        studentName: kainat.studentName,
        rollNo: kainat.rollNo,
        parentName: kainat.parentName,
        parentWhatsapp: kainat.parentWhatsapp,
        status: 'Present',
        alertSent: false,
      },
    ],
  });

  // Sample Admission Application
  await prisma.admissionApplication.create({
    data: {
      applicationNumber: 'GVS-0146',
      studentName: 'Hamza Tariq',
      dateOfBirth: '2016-03-15',
      gender: 'Male',
      classApplying: '5-A',
      parentName: 'Tariq Mehmood',
      parentWhatsapp: '+923001234215',
      address: 'House 101, Street 3, Askari 11, Lahore',
      previousSchool: 'Sunshine Public School',
      status: 'Pending',
    },
  });

  // Sample Exam Results
  await prisma.studentResult.createMany({
    data: [
      {
        studentId: ahmed.id,
        rollNo: '101',
        studentName: ahmed.studentName,
        className: '5-A',
        dateOfBirth: ahmed.dateOfBirth,
        examName: 'Final Exam 2026',
        subjectsJson: JSON.stringify([
          { subject: 'English', maxMarks: 100, marksObtained: 88, grade: 'A' },
          { subject: 'Mathematics', maxMarks: 100, marksObtained: 94, grade: 'A+' },
          { subject: 'Science', maxMarks: 100, marksObtained: 90, grade: 'A+' },
          { subject: 'Social Studies', maxMarks: 100, marksObtained: 82, grade: 'A' },
          { subject: 'Hindi', maxMarks: 100, marksObtained: 85, grade: 'A' },
        ]),
        totalMaxMarks: 500,
        totalObtained: 439,
        percentage: 87.8,
        grade: 'A+',
        status: 'PASS',
        published: true,
        publishedAt: new Date().toISOString(),
      },
      {
        studentId: ayesha.id,
        rollNo: '102',
        studentName: ayesha.studentName,
        className: '5-A',
        dateOfBirth: ayesha.dateOfBirth,
        examName: 'Final Exam 2026',
        subjectsJson: JSON.stringify([
          { subject: 'English', maxMarks: 100, marksObtained: 92, grade: 'A+' },
          { subject: 'Mathematics', maxMarks: 100, marksObtained: 89, grade: 'A' },
          { subject: 'Science', maxMarks: 100, marksObtained: 95, grade: 'A+' },
          { subject: 'Social Studies', maxMarks: 100, marksObtained: 91, grade: 'A+' },
          { subject: 'Hindi', maxMarks: 100, marksObtained: 87, grade: 'A' },
        ]),
        totalMaxMarks: 500,
        totalObtained: 454,
        percentage: 90.8,
        grade: 'A+',
        status: 'PASS',
        published: true,
        publishedAt: new Date().toISOString(),
      },
    ],
  });

  // Sample Notices
  await prisma.notice.createMany({
    data: [
      {
        title: 'Winter Uniform Advisory',
        message: 'Winter navy blue sweaters and standard coats are mandatory starting Monday.',
        audienceType: 'ALL',
        totalRecipients: 6,
        sentCount: 6,
        failedCount: 0,
      },
      {
        title: 'Annual Sports Day',
        message: 'Green Valley School Annual Sports Gala will take place on 15th December at Main Campus Ground.',
        audienceType: 'ALL',
        totalRecipients: 6,
        sentCount: 6,
        failedCount: 0,
      },
    ],
  });

  // Sample Daily Diary
  await prisma.diaryEntry.createMany({
    data: [
      {
        className: 'PREP - YELLOW',
        subject: 'English',
        task: 'Trace and write capital letters A to Z on homework worksheet #4.',
        dueDate: 'Tomorrow 08:30 AM',
        date: today,
      },
      {
        className: 'PREP - YELLOW',
        subject: 'Mathematics',
        task: 'Numbers 1 to 20 count & match object shapes in workbook.',
        dueDate: 'Monday',
        date: today,
      },
      {
        className: '5-A',
        subject: 'Mathematics',
        task: 'Complete Exercise 4.2 fractions problems #1-10 in notebook.',
        dueDate: 'Tomorrow',
        date: today,
      },
    ],
  });
}
