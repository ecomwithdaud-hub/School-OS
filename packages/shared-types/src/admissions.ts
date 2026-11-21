export enum AdmissionStatus {
  APPLIED = 'APPLIED',
  DOCS_VERIFIED = 'DOCS_VERIFIED',
  TEST_SCHEDULED = 'TEST_SCHEDULED',
  TEST_COMPLETED = 'TEST_COMPLETED',
  MERIT_LISTED = 'MERIT_LISTED',
  OFFERED = 'OFFERED',
  ENROLLED = 'ENROLLED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}

export enum QuotaCategory {
  OPEN_MERIT = 'OPEN_MERIT',
  CANTONMENT_RESIDENT = 'CANTONMENT_RESIDENT',
  ARMED_FORCES = 'ARMED_FORCES',
  STAFF_CHILD = 'STAFF_CHILD',
  SIBLING_CONCESSION = 'SIBLING_CONCESSION',
}

export interface AdmissionApplicationDto {
  id: string;
  applicationNumber: string; // e.g. "APP-2026-0042"
  schoolId: string;
  campusId: string;
  campusName?: string;
  academicSessionYear: string; // e.g. "2026-2027"
  targetGrade: string; // e.g. "Grade 9 (Science)", "Nursery"
  studentName: string;
  studentNameUrdu?: string | null;
  dateOfBirth: Date | string;
  gender: 'MALE' | 'FEMALE';
  bFormNumber: string; // NADRA B-Form 13-digit format: 35201-XXXXXXX-X
  fatherName: string;
  fatherCnic: string;
  fatherOccupation?: string | null;
  guardianPhone: string;
  guardianEmail?: string | null;
  homeAddress: string;
  cantonmentWard?: string | null;
  quotaCategory: QuotaCategory;
  siblingStudentId?: string | null;
  siblingStudentName?: string | null;
  suggestedSiblingStudentId?: string | null;
  isSiblingConfirmed?: boolean;
  siblingConfirmedByUserId?: string | null;
  siblingConfirmedAt?: Date | string | null;
  status: AdmissionStatus;
  testRollNumber?: string | null;
  testDate?: Date | string | null;
  testRoom?: string | null;
  testMarksUrdu?: number | null;
  testMarksEnglish?: number | null;
  testMarksMath?: number | null;
  testMarksScience?: number | null;
  totalScore?: number | null;
  percentageScore?: number | null;
  meritRank?: number | null;
  interviewDate?: Date | string | null;
  interviewRemarks?: string | null;
  offerValidUntil?: Date | string | null;
  enrolledStudentId?: string | null;
  enrolledAdmissionNumber?: string | null;
  admissionChallanId?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateAdmissionApplicationDto {
  campusId: string;
  academicSessionYear: string;
  targetGrade: string;
  studentName: string;
  studentNameUrdu?: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: 'MALE' | 'FEMALE';
  bFormNumber: string;
  fatherName: string;
  fatherCnic: string;
  fatherOccupation?: string;
  guardianPhone: string;
  guardianEmail?: string;
  homeAddress: string;
  cantonmentWard?: string;
  quotaCategory?: QuotaCategory;
  siblingStudentId?: string;
}

export interface ScheduleTestDto {
  testDate: string; // YYYY-MM-DD
  testRoom: string; // e.g. "Hall A - Main Auditorium"
}

export interface RecordTestScoreDto {
  testMarksUrdu: number;
  testMarksEnglish: number;
  testMarksMath: number;
  testMarksScience: number;
  interviewRemarks?: string;
}

export interface GenerateMeritListDto {
  campusId: string;
  academicSessionYear: string;
  targetGrade: string;
  minimumPassingPercentage?: number; // default 50
  totalSeatsAvailable?: number; // default 30 per section
}

export interface MeritListResultDto {
  campusId: string;
  academicSessionYear: string;
  targetGrade: string;
  totalApplicantsTested: number;
  qualifiedApplicantsCount: number;
  rankedApplicants: {
    applicationId: string;
    applicationNumber: string;
    studentName: string;
    fatherName: string;
    bFormNumber: string;
    quotaCategory: QuotaCategory;
    totalScore: number;
    percentageScore: number;
    meritRank: number;
    isOffered: boolean;
  }[];
}

export interface ConvertEnrollmentDto {
  sectionId?: string;
  rollNumber?: string;
  admissionFeePaisa?: number; // Integer Paisa (default 1,500,000 = Rs. 15,000)
  securityDepositPaisa?: number; // Integer Paisa (default 1,000,000 = Rs. 10,000)
  firstMonthTuitionPaisa?: number; // Integer Paisa (default 650,000 = Rs. 6,500)
  postAdmissionGl?: boolean; // If true, posts Debit 1010-CASH vs Credits (4020, 2030, 4010)
}

export interface EnrollmentConversionResultDto {
  applicationId: string;
  applicationNumber: string;
  studentId: string;
  admissionNumber: string; // e.g. "DEMO-BC-2026-0105"
  studentName: string;
  targetGrade: string;
  challanId: string;
  challanNumber: string;
  totalAdmissionFeePaisa: number;
  journalEntryId?: string;
}
