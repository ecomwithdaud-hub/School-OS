export enum BookCategory {
  PCTB_TEXTBOOK = 'PCTB_TEXTBOOK',
  ISLAMIC_LITERATURE = 'ISLAMIC_LITERATURE',
  URDU_LITERATURE = 'URDU_LITERATURE',
  ENGLISH_LITERATURE = 'ENGLISH_LITERATURE',
  SCIENCE_REFERENCE = 'SCIENCE_REFERENCE',
  GENERAL_KNOWLEDGE = 'GENERAL_KNOWLEDGE',
  CHILDRENS_STORY = 'CHILDRENS_STORY',
}

export enum BookCopyStatus {
  AVAILABLE = 'AVAILABLE',
  ISSUED = 'ISSUED',
  RESERVED = 'RESERVED',
  LOST = 'LOST',
  DAMAGED = 'DAMAGED',
}

export enum BookLoanStatus {
  ACTIVE = 'ACTIVE',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE',
  LOST = 'LOST',
}

export enum BorrowerType {
  STUDENT = 'STUDENT',
  STAFF = 'STAFF',
}

export interface BookCopyDto {
  id: string;
  bookTitleId: string;
  accessionNo: string;
  barcodeString: string;
  status: BookCopyStatus;
  procurementPricePaisa: number;
  procuredAt: string;
}

export interface BookTitleDto {
  id: string;
  schoolId: string;
  campusId: string;
  campusName: string;
  title: string;
  titleUrdu?: string;
  author: string;
  publisher?: string;
  edition?: string;
  isbn?: string;
  category: BookCategory;
  classGrade?: string;
  ddcNumber?: string;
  rackShelfLocation: string;
  totalCopiesCount: number;
  availableCopiesCount: number;
  issuedCopiesCount: number;
  copies?: BookCopyDto[];
  createdAt: Date;
}

export interface CreateBookTitleDto {
  campusId: string;
  title: string;
  titleUrdu?: string;
  author: string;
  publisher?: string;
  edition?: string;
  isbn?: string;
  category: BookCategory;
  classGrade?: string;
  ddcNumber?: string;
  rackShelfLocation: string;
  initialCopiesCount?: number;
  pricePaisa?: number;
}

export interface AddBookCopyDto {
  bookTitleId: string;
  accessionNo: string;
  procurementPricePaisa: number;
}

export interface IssueBookLoanDto {
  accessionNo: string;
  borrowerType: BorrowerType;
  borrowerId: string;
  loanDurationDays?: number;
}

export interface BookLoanDto {
  id: string;
  loanNumber: string;
  schoolId: string;
  campusId: string;
  campusName: string;
  bookTitleId: string;
  bookTitle: string;
  bookTitleUrdu?: string;
  author: string;
  bookCopyId: string;
  accessionNo: string;
  barcodeString: string;
  borrowerType: BorrowerType;
  borrowerId: string;
  borrowerName: string;
  borrowerIdentifier: string; // Admission No or Staff Code
  borrowerContact?: string;
  issuedAt: string;
  dueDate: string;
  returnedAt?: string;
  status: BookLoanStatus;
  overdueDays: number;
  finePaisa: number;
  finePKR: string;
  finePaid: boolean;
  journalEntryId?: string;
  notes?: string;
}

export interface ReturnBookLoanDto {
  loanId: string;
  returnCondition?: 'GOOD' | 'DAMAGED' | 'LOST';
  finePaidCash?: boolean;
  lostPenaltyPaisa?: number;
  notes?: string;
}

export interface BookFineReceiptDto {
  id: string;
  receiptNo: string;
  loanId: string;
  borrowerName: string;
  borrowerIdentifier: string;
  amountPaisa: number;
  amountPKR: string;
  reason: string;
  date: string;
  journalEntryId?: string;
}
