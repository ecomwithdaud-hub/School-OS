export enum SubjectCategory {
  COMPULSORY = 'COMPULSORY',
  ELECTIVE = 'ELECTIVE',
  PRACTICAL = 'PRACTICAL',
}

export enum ExamTermType {
  FIRST_TERM = 'FIRST_TERM',
  MID_TERM = 'MID_TERM',
  FINAL_TERM = 'FINAL_TERM',
  PRE_BOARD_MOCK = 'PRE_BOARD_MOCK',
  BISE_MATRIC_ANNUAL = 'BISE_MATRIC_ANNUAL',
}

export enum MatricBoard {
  BISE_LAHORE = 'BISE_LAHORE',
  BISE_RAWALPINDI = 'BISE_RAWALPINDI',
  FEDERAL_BOARD = 'FEDERAL_BOARD',
}

export enum StudentExamStatus {
  PASS = 'PASS',
  FAIL = 'FAIL',
  ABSENT = 'ABSENT',
  COMPARTMENT = 'COMPARTMENT',
}

export interface SubjectDto {
  id: string;
  code: string;
  name: string;
  urduName: string;
  category: SubjectCategory;
  gradeTier: string;
  defaultMaxMarks: number;
  passMarks: number;
  hasPractical: boolean;
  practicalMaxMarks?: number;
}

export interface ExamTermDto {
  id: string;
  schoolId: string;
  campusId: string;
  name: string;
  termType: ExamTermType;
  sessionYear: string;
  startDate: string;
  endDate: string;
  isLocked: boolean;
}

export interface EnterMarkItemDto {
  studentId: string;
  theoryMarks: number;
  practicalMarks?: number;
  teacherRemarks?: string;
  isAbsent?: boolean;
}

export interface BulkEnterMarksDto {
  examTermId: string;
  subjectId: string;
  sectionId: string;
  marks: EnterMarkItemDto[];
}

export interface ExamMarkRecord {
  id: string;
  studentId: string;
  admissionNo: string;
  studentName: string;
  subjectCode: string;
  subjectName: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  status: StudentExamStatus;
  teacherRemarks?: string;
}

export interface SubjectReportLine {
  subjectCode: string;
  subjectName: string;
  urduName: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  status: StudentExamStatus;
  remarks: string;
}

export interface StudentReportCardDto {
  studentId: string;
  admissionNo: string;
  fullName: string;
  fatherName: string;
  campusName: string;
  gradeTier: string;
  sectionName: string;
  sessionYear: string;
  termName: string;
  totalMarksObtained: number;
  maxTotalMarks: number;
  overallPercentage: number;
  overallGrade: string;
  classRank: number;
  totalStudentsInSection: number;
  attendancePercentage: number;
  subjectLines: SubjectReportLine[];
  principalRemarksEn: string;
  principalRemarksUr: string;
  issuedAt: string;
}

export interface ExamScheduleItem {
  paperDate: string;
  timeSlot: string; // e.g. "08:30 AM - 11:30 AM"
  subjectCode: string;
  subjectName: string;
  paperCode: string;
  roomOrLab: string;
}

export interface BiseRollNumberSlipDto {
  studentId: string;
  rollNumber: string;
  registrationNo: string;
  candidateName: string;
  fatherName: string;
  bFormNo: string;
  dateOfBirth: string;
  stream: string;
  biseBoard: MatricBoard;
  examSession: string; // "Matric Annual Examination 2026"
  centerCode: string;
  centerName: string;
  theorySchedule: ExamScheduleItem[];
  practicalSchedule: ExamScheduleItem[];
  instructionsUrdu: string[];
}

export interface GazetteEntryDto {
  rollNumber: string;
  candidateName: string;
  totalMarksObtained: number;
  maxMarks: number;
  grade: string;
  resultStatus: StudentExamStatus;
  failedSubjects: string[];
  matchedStudentId?: string;
}

export interface GazetteParseResultDto {
  examYear: string;
  board: MatricBoard;
  totalEntriesParsed: number;
  totalPassed: number;
  totalFailed: number;
  totalCompartments: number;
  passPercentage: number;
  entries: GazetteEntryDto[];
}
