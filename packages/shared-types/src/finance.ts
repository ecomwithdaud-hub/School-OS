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
