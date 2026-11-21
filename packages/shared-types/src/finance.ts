export type Paisa = number; // integer paisa (e.g., 500000 = Rs. 5,000.00)

export type ChallanStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIAL'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'MOBILE_WALLET';
export type PaymentStatus = 'PENDING_VERIFY' | 'VERIFIED' | 'REJECTED';

export interface FeeHead {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  isMandatory: boolean;
  createdAt: Date;
}

export interface ChallanLine {
  id: string;
  challanId: string;
  feeHeadId: string;
  title: string;
  amountPaisa: Paisa;
}

export interface Challan {
  id: string;
  schoolId: string;
  campusId: string;
  familyId: string;
  studentId: string;
  batchId?: string;
  challanNo: string;
  billingMonth: string; // YYYY-MM
  dueDate: string; // YYYY-MM-DD
  totalAmountPaisa: Paisa;
  status: ChallanStatus;
  pdfStorageKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentReceipt {
  id: string;
  challanId: string;
  amountPaisa: Paisa;
  method: PaymentMethod;
  referenceNo?: string;
  proofDocumentKey?: string;
  status: PaymentStatus;
  verifiedByUserId?: string;
  rejectionReason?: string;
  createdAt: Date;
}

// Double-Entry Ledger Invariants
export type AccountCategory = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface ChartOfAccount {
  id: string;
  schoolId: string;
  code: string; // e.g. "1010-CASH", "1200-RECEIVABLES", "4010-TUITION-REVENUE"
  name: string;
  category: AccountCategory;
}

export interface JournalLine {
  id: string;
  journalEntryId: string;
  accountId: string;
  debitPaisa: Paisa;
  creditPaisa: Paisa;
  memo?: string;
}

export interface JournalEntry {
  id: string;
  schoolId: string;
  campusId?: string;
  entryDate: string; // YYYY-MM-DD
  reference: string; // e.g. "CHALLAN:2026-11-0001", "PAYMENT:REC-991"
  description: string;
  isPosted: boolean;
  postedAt?: Date;
  lines: JournalLine[]; // Invariant: sum(debitPaisa) === sum(creditPaisa)
  createdAt: Date;
}

// ==========================================
// SPRINT 11: 3-PART CHALLAN, CASH DESK & VERIFICATION
// ==========================================

export type ChallanCopyType = 'BANK_COPY' | 'SCHOOL_COPY' | 'PARENT_COPY';

export interface ChallanFeeLineDto {
  headCode: string;
  headName: string;
  headNameUrdu: string;
  amountPaisa: Paisa;
  discountPaisa: Paisa;
  netPaisa: Paisa;
}

export interface ChallanDocumentDto {
  challanId: string;
  challanNo: string;
  barcode: string; // e.g. "*CH202611B101*"
  schoolName: string;
  schoolNameUrdu: string;
  campusName: string;
  campusAddress: string;
  bankDetails: {
    bankName: string;
    branchName: string;
    accountTitle: string;
    accountNumber: string;
    iban: string;
  };
  studentDetails: {
    studentId: string;
    admissionNo: string;
    studentName: string;
    fatherName: string;
    familyCode: string;
    classGrade: string;
    section: string;
  };
  billingMonth: string; // "November 2026"
  issueDate: string; // "YYYY-MM-DD"
  dueDate: string; // "YYYY-MM-DD"
  validTillDate: string; // "YYYY-MM-DD"
  lines: ChallanFeeLineDto[];
  grossAmountPaisa: Paisa;
  totalDiscountPaisa: Paisa;
  lateFeeFinePaisa: Paisa;
  payableBeforeDueDatePaisa: Paisa;
  payableAfterDueDatePaisa: Paisa;
  amountInWords: string; // e.g. "Rupees Six Thousand Only"
  status: ChallanStatus;
  copies: ChallanCopyType[];
  instructions: string[];
}

export interface CashDeskPaymentDto {
  challanId: string;
  amountPaisa: Paisa;
  collectedByStaff: string;
  receiptNotes?: string;
}

export interface CashReceiptVoucherDto {
  voucherNo: string;
  challanNo: string;
  studentAdmissionNo: string;
  studentName: string;
  familyCode: string;
  amountPaisa: Paisa;
  amountInWords: string;
  collectedAt: string;
  cashierName: string;
  journalEntryId: string;
  notes?: string;
}

export interface PaymentVerificationQueueItem {
  id: string;
  challanId: string;
  challanNo: string;
  studentName: string;
  admissionNo: string;
  gradeTier: string;
  campusName: string;
  amountPaisa: Paisa;
  channel: PaymentMethod;
  referenceNo?: string;
  proofDocumentKey?: string;
  submittedAt: string;
  status: PaymentStatus;
  rejectionReason?: string;
}

