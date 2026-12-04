import fs from 'fs';
import path from 'path';

export interface AdmissionApplication {
  id: string;
  applicationNumber: string; // Format GVS-0147
  studentName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  classApplying: string;
  parentName: string;
  parentWhatsapp: string;
  address: string;
  previousSchool?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  updatedAt: string;
}

export interface StudentRecord {
  id: string;
  rollNo: string;
  studentName: string;
  class: string;
  section: string;
  gender: string;
  dateOfBirth: string;
  parentName: string;
  parentWhatsapp: string;
  address: string;
  admissionNo: string;
  createdAt: string;
}

export interface FeeStructure {
  id: string;
  class: string;
  feeType: string; // Monthly, Admission, Exam, Transport
  amount: number;
  frequency: 'Monthly' | 'One-Time' | 'Term';
}

export interface FeeInvoice {
  id: string;
  invoiceNumber: string; // e.g. INV-GVS-2026-001
  studentId: string;
  studentName: string;
  class: string;
  rollNo: string;
  parentName: string;
  parentWhatsapp: string;
  month: string;
  feeType: string;
  amount: number;
  dueDate: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  paymentLink: string;
  paidAt?: string;
  paymentMode?: 'JAZZCASH' | 'EASYPAISA' | 'BANK_TRANSFER' | 'CASH' | 'UPI' | 'NET_BANKING';
  transactionRef?: string;
  receiptNumber?: string;
  remindersSent?: {
    twoDaysBefore?: string;
    onDueDate?: string;
    overdue?: string;
  };
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  class: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  parentName: string;
  parentWhatsapp: string;
  status: 'Present' | 'Absent';
  alertSent: boolean;
  alertSentAt?: string;
  createdAt: string;
}

export interface SubjectMark {
  subject: string;
  maxMarks: number;
  marksObtained: number;
  grade: string;
}

export interface StudentResult {
  id: string;
  rollNo: string;
  studentName: string;
  class: string;
  dateOfBirth: string;
  examName: string;
  subjects: SubjectMark[];
  totalMaxMarks: number;
  totalMarksObtained: number;
  percentage: number;
  grade: string;
  resultStatus: 'PASS' | 'FAIL';
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
}

export interface BulkNotice {
  id: string;
  title: string;
  message: string;
  audience: 'ALL_PARENTS' | 'SPECIFIC_CLASS' | 'SPECIFIC_STUDENTS';
  targetClass?: string;
  targetStudentIds?: string[];
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  status: 'Sent' | 'Failed' | 'Partial';
  createdAt: string;
}

export interface WhatsAppMessageLog {
  id: string;
  recipientPhone: string;
  recipientName?: string;
  messageType: 'text' | 'template' | 'document';
  templateName?: string;
  content: string;
  status: 'SENT' | 'DELIVERED' | 'FAILED' | 'SIMULATED';
  metaMessageId?: string;
  error?: string;
  timestamp: string;
}

export interface SchoolDatabaseSchema {
  applications: AdmissionApplication[];
  students: StudentRecord[];
  feeStructures: FeeStructure[];
  feeInvoices: FeeInvoice[];
  attendance: AttendanceRecord[];
  results: StudentResult[];
  notices: BulkNotice[];
  whatsappLogs: WhatsAppMessageLog[];
  nextApplicationCounter: number;
}

// Data directory resolution
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'green_valley_db.json');

// Initial seed data with 5 students in Class 5-A, 1 class 5-A, 1 fee invoice
function getInitialSeedData(): SchoolDatabaseSchema {
  const now = new Date().toISOString();

  const students: StudentRecord[] = [
    {
      id: 'stu-101',
      rollNo: '101',
      studentName: 'Ahmed Raza',
      class: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2016-04-12',
      parentName: 'Muhammad Raza',
      parentWhatsapp: '+923001234210',
      address: 'House 14, Street 5, DHA Phase 5, Lahore',
      admissionNo: 'GVS-2024-0101',
      createdAt: now,
    },
    {
      id: 'stu-102',
      rollNo: '102',
      studentName: 'Ayesha Khan',
      class: '5-A',
      section: 'A',
      gender: 'Female',
      dateOfBirth: '2016-06-25',
      parentName: 'Hussain Ahmed',
      parentWhatsapp: '+923001234211',
      address: 'Flat 402, Rosewood Heights, Gulberg, Lahore',
      admissionNo: 'GVS-2024-0102',
      createdAt: now,
    },
    {
      id: 'stu-103',
      rollNo: '103',
      studentName: 'Bilal Hussain',
      class: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2016-01-18',
      parentName: 'Ahmed Hussain',
      parentWhatsapp: '+923001234212',
      address: 'House 77, Model Town, Lahore',
      admissionNo: 'GVS-2024-0103',
      createdAt: now,
    },
    {
      id: 'stu-104',
      rollNo: '104',
      studentName: 'Fatima Zahra',
      class: '5-A',
      section: 'A',
      gender: 'Female',
      dateOfBirth: '2016-09-05',
      parentName: 'Ahmed Zahra',
      parentWhatsapp: '+923001234213',
      address: 'House 2, Street 3, DHA Phase 6, Lahore',
      admissionNo: 'GVS-2024-0104',
      createdAt: now,
    },
    {
      id: 'stu-105',
      rollNo: '105',
      studentName: 'Usman Ali',
      class: '5-A',
      section: 'A',
      gender: 'Male',
      dateOfBirth: '2016-03-30',
      parentName: 'Imran Ali',
      parentWhatsapp: '+923001234214',
      address: 'House 22, Street 8, DHA Phase 4, Lahore',
      admissionNo: 'GVS-2024-0105',
      createdAt: now,
    },
  ];

  const paymentLink = '/pay/INV-2026-DEC-001';

  const feeInvoices: FeeInvoice[] = [
    {
      id: 'inv-gvs-001',
      invoiceNumber: 'INV-2026-DEC-001',
      studentId: 'stu-101',
      studentName: 'Ahmed Raza',
      class: '5-A',
      rollNo: '101',
      parentName: 'Muhammad Raza',
      parentWhatsapp: '+923001234210',
      month: 'December 2026',
      feeType: 'Monthly Tuition Fee',
      amount: 2500,
      dueDate: '2026-12-10',
      status: 'Pending',
      paymentLink,
      createdAt: now,
    },
    {
      id: 'inv-gvs-002',
      invoiceNumber: 'INV-2026-DEC-002',
      studentId: 'stu-102',
      studentName: 'Ayesha Khan',
      class: '5-A',
      rollNo: '102',
      parentName: 'Hussain Ahmed',
      parentWhatsapp: '+923001234211',
      month: 'December 2026',
      feeType: 'Monthly Tuition Fee',
      amount: 2500,
      dueDate: '2026-12-10',
      status: 'Paid',
      paidAt: '2026-11-28T10:15:00Z',
      paymentMode: 'JAZZCASH',
      transactionRef: 'JC/983948271039',
      receiptNumber: 'REC-2026-0042',
      paymentLink,
      createdAt: now,
    },
  ];

  const feeStructures: FeeStructure[] = [
    { id: 'fs-1', class: '5-A', feeType: 'Monthly Tuition Fee', amount: 2500, frequency: 'Monthly' },
    { id: 'fs-2', class: '5-A', feeType: 'Admission Fee', amount: 5000, frequency: 'One-Time' },
    { id: 'fs-3', class: '5-A', feeType: 'Term Examination Fee', amount: 800, frequency: 'Term' },
  ];

  const initialResults: StudentResult[] = [
    {
      id: 'res-101',
      rollNo: '101',
      studentName: 'Ahmed Raza',
      class: '5-A',
      dateOfBirth: '2016-04-12',
      examName: 'Mid-Term Examination 2026',
      subjects: [
        { subject: 'Mathematics', maxMarks: 100, marksObtained: 92, grade: 'A+' },
        { subject: 'English', maxMarks: 100, marksObtained: 88, grade: 'A' },
        { subject: 'Science', maxMarks: 100, marksObtained: 95, grade: 'A+' },
        { subject: 'Social Studies', maxMarks: 100, marksObtained: 85, grade: 'A' },
        { subject: 'Hindi', maxMarks: 100, marksObtained: 90, grade: 'A+' },
      ],
      totalMaxMarks: 500,
      totalMarksObtained: 450,
      percentage: 90.0,
      grade: 'A+',
      resultStatus: 'PASS',
      isPublished: true,
      publishedAt: now,
      createdAt: now,
    },
    {
      id: 'res-102',
      rollNo: '102',
      studentName: 'Ayesha Khan',
      class: '5-A',
      dateOfBirth: '2016-06-25',
      examName: 'Mid-Term Examination 2026',
      subjects: [
        { subject: 'Mathematics', maxMarks: 100, marksObtained: 96, grade: 'A+' },
        { subject: 'English', maxMarks: 100, marksObtained: 94, grade: 'A+' },
        { subject: 'Science', maxMarks: 100, marksObtained: 98, grade: 'A+' },
        { subject: 'Social Studies', maxMarks: 100, marksObtained: 92, grade: 'A+' },
        { subject: 'Hindi', maxMarks: 100, marksObtained: 95, grade: 'A+' },
      ],
      totalMaxMarks: 500,
      totalMarksObtained: 475,
      percentage: 95.0,
      grade: 'A+',
      resultStatus: 'PASS',
      isPublished: true,
      publishedAt: now,
      createdAt: now,
    },
  ];

  return {
    applications: [
      {
        id: 'app-001',
        applicationNumber: 'GVS-0146',
        studentName: 'Hamza Tariq',
        dateOfBirth: '2016-08-14',
        gender: 'Male',
        classApplying: '5-A',
        parentName: 'Tariq Mehmood',
        parentWhatsapp: '+923001234215',
        address: 'House 12, Mall Road, Lahore',
        previousSchool: 'Sunshine Public School',
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      },
    ],
    students,
    feeStructures,
    feeInvoices,
    attendance: [],
    results: initialResults,
    notices: [
      {
        id: 'not-001',
        title: 'Winter Vacation Circular',
        message: 'NOTICE: Kal (29 Nov) school band rahega. Monday se classes normal hongi. - Green Valley School',
        audience: 'ALL_PARENTS',
        totalRecipients: 5,
        sentCount: 5,
        failedCount: 0,
        status: 'Sent',
        createdAt: now,
      },
    ],
    whatsappLogs: [],
    nextApplicationCounter: 147, // Next is GVS-0147
  };
}

class DatabaseManager {
  private memoryDb: SchoolDatabaseSchema | null = null;

  private getDbFilePath(): string {
    const candidates = [
      path.join(process.cwd(), 'data', 'green_valley_db.json'),
      path.join(process.cwd(), 'apps', 'web', 'data', 'green_valley_db.json'),
      path.join(__dirname, '..', '..', '..', 'data', 'green_valley_db.json'),
      path.join(__dirname, '..', '..', 'data', 'green_valley_db.json'),
    ];
    for (const p of candidates) {
      try {
        if (fs.existsSync(p)) return p;
      } catch {
        // Continue
      }
    }
    return candidates[0];
  }

  public getDb(): SchoolDatabaseSchema {
    if (this.memoryDb) {
      return this.memoryDb;
    }

    try {
      const dbFile = this.getDbFilePath();
      if (fs.existsSync(dbFile)) {
        const raw = fs.readFileSync(dbFile, 'utf-8');
        this.memoryDb = JSON.parse(raw);
        return this.memoryDb!;
      }
    } catch (e) {
      console.warn('Error reading db file, using seed data:', e);
    }

    this.memoryDb = getInitialSeedData();
    this.saveDb(this.memoryDb);
    return this.memoryDb;
  }

  public saveDb(data: SchoolDatabaseSchema): void {
    this.memoryDb = data;
    try {
      const dbFile = this.getDbFilePath();
      const dbDir = path.dirname(dbFile);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }
      fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Warning: could not write to disk, using in-memory db:', e);
    }
  }

  // Auto-increment Application Number: e.g. GVS-0147
  public generateNextApplicationNumber(): string {
    const db = this.getDb();
    const counter = db.nextApplicationCounter || 147;
    const formatted = `GVS-${String(counter).padStart(4, '0')}`;
    db.nextApplicationCounter = counter + 1;
    this.saveDb(db);
    return formatted;
  }

  // Auto-increment Receipt Number: e.g. REC-2026-0043
  public generateNextReceiptNumber(): string {
    const db = this.getDb();
    const count = (db.feeInvoices.filter((i) => i.receiptNumber).length || 0) + 43;
    return `REC-2026-${String(count).padStart(4, '0')}`;
  }
}

export const dbManager = new DatabaseManager();
