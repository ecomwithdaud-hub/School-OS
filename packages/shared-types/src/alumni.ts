export enum GraduationStream {
  SCIENCE = 'SCIENCE',
  COMP_SCI = 'COMP_SCI',
  ARTS = 'ARTS',
}

export enum AlumniPrivacy {
  PUBLIC_DIRECTORY = 'PUBLIC_DIRECTORY',
  CAMPUS_ONLY = 'CAMPUS_ONLY',
  HIDDEN = 'HIDDEN',
}

export enum CertificateType {
  LEAVING_CERTIFICATE = 'LEAVING_CERTIFICATE',
  CHARACTER_CERTIFICATE = 'CHARACTER_CERTIFICATE',
  PROVISIONAL_TRANSCRIPT = 'PROVISIONAL_TRANSCRIPT',
}

export enum CertificateConduct {
  EXEMPLARY = 'EXEMPLARY',
  VERY_GOOD = 'VERY_GOOD',
  GOOD = 'GOOD',
  SATISFACTORY = 'SATISFACTORY',
}

export enum EndowmentFundType {
  NEED_BASED_SCHOLARSHIP = 'NEED_BASED_SCHOLARSHIP',
  CAMPUS_INFRASTRUCTURE = 'CAMPUS_INFRASTRUCTURE',
  SPORTS_DEVELOPMENT = 'SPORTS_DEVELOPMENT',
  GENERAL_ENDOWMENT = 'GENERAL_ENDOWMENT',
}

export enum DonationPaymentMethod {
  ONLINE_TRANSFER = 'ONLINE_TRANSFER',
  CHEQUE = 'CHEQUE',
  CASH = 'CASH',
  INTERNATIONAL_REMITTANCE = 'INTERNATIONAL_REMITTANCE',
}

export interface AlumniProfileDto {
  id: string;
  campusId: string;
  studentId?: string | null;
  fullName: string;
  matricRollNo: string;
  biseRegistrationNo: string;
  graduationYear: number;
  graduationStream: GraduationStream;
  matricMarks: number;
  matricGrade: string;
  currentDesignation: string;
  organization: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  privacy: AlumniPrivacy;
  isVerified: boolean;
  createdAt: string;
}

export interface IssuedCertificateDto {
  id: string;
  campusId: string;
  certificateNumber: string; // e.g. "LCPHS-SLC-2026-0042"
  certificateType: CertificateType;
  studentId: string;
  studentName: string;
  fatherName: string;
  admissionNumber: string;
  matricRollNo: string;
  admissionDate: string;
  leavingDate: string;
  leavingReason: string;
  conduct: CertificateConduct;
  biseLahoreMarks?: string | null;
  qrPayload: string;
  issuedById: string;
  issuedByName: string;
  issuedAt: string;
}

export interface EndowmentDonationDto {
  id: string;
  campusId: string;
  receiptNumber: string; // e.g. "LCPHS-DRV-2026-0012"
  donorName: string;
  donorAlumniId?: string | null;
  donorEmail?: string | null;
  donorPhone?: string | null;
  matricBatchYear?: number | null;
  fundType: EndowmentFundType;
  amountPaisa: number;
  paymentMethod: DonationPaymentMethod;
  transactionReference: string;
  journalEntryId: string;
  notes?: string | null;
  createdAt: string;
}

export interface CreateAlumniProfileDto {
  campusId: string;
  studentId?: string;
  fullName: string;
  matricRollNo: string;
  biseRegistrationNo: string;
  graduationYear: number;
  graduationStream: GraduationStream;
  matricMarks: number;
  matricGrade: string;
  currentDesignation: string;
  organization: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  privacy?: AlumniPrivacy;
}

export interface IssueCertificateDto {
  campusId: string;
  certificateType: CertificateType;
  studentId: string;
  studentName: string;
  fatherName: string;
  admissionNumber: string;
  matricRollNo: string;
  admissionDate: string;
  leavingDate: string;
  leavingReason: string;
  conduct: CertificateConduct;
  biseLahoreMarks?: string;
}

export interface RecordDonationDto {
  campusId: string;
  donorName: string;
  donorAlumniId?: string;
  donorEmail?: string;
  donorPhone?: string;
  matricBatchYear?: number;
  fundType: EndowmentFundType;
  amountPaisa: number; // Integer Paisa
  paymentMethod: DonationPaymentMethod;
  transactionReference: string;
  notes?: string;
}

export interface DonationReceiptResultDto {
  receiptNumber: string;
  donorName: string;
  fundType: EndowmentFundType;
  amountPaisa: number;
  amountRupees: number;
  journalEntryId: string;
  isBalanced: boolean;
  debitAccount: string;
  creditAccount: string;
  date: string;
}
