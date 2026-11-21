export enum PtmSessionStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PtmSlotStatus {
  AVAILABLE = 'AVAILABLE',
  BOOKED = 'BOOKED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export enum PtmAcademicTerm {
  TERM_1 = 'TERM_1',
  MIDTERM = 'MIDTERM',
  TERM_2 = 'TERM_2',
  FINAL_TERM = 'FINAL_TERM',
  MATRIC_MOCK = 'MATRIC_MOCK',
}

export enum PtmRating {
  OUTSTANDING = 'OUTSTANDING',
  GOOD = 'GOOD',
  SATISFACTORY = 'SATISFACTORY',
  NEEDS_ATTENTION = 'NEEDS_ATTENTION',
  CRITICAL = 'CRITICAL',
}

export interface PtmSessionDto {
  id: string;
  campusId: string;
  title: string;
  term: PtmAcademicTerm;
  academicYear: string;
  ptmDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm (e.g. "09:00")
  endTime: string; // HH:mm (e.g. "14:00")
  slotDurationMinutes: number; // e.g. 15
  status: PtmSessionStatus;
  createdAt: string;
}

export interface PtmSlotDto {
  id: string;
  campusId: string;
  sessionId: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  startTime: string; // ISO or HH:mm
  endTime: string; // ISO or HH:mm
  slotLabel: string; // e.g. "09:15 - 09:30"
  status: PtmSlotStatus;
  parentId?: string | null;
  parentName?: string | null;
  studentId?: string | null;
  studentName?: string | null;
  bookedAt?: string | null;
  meetingNotes?: string | null;
}

export interface PtmFeedbackDto {
  id: string;
  campusId: string;
  slotId: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  academicRating: PtmRating;
  conductRating: PtmRating;
  homeworkConsistency: PtmRating;
  strengthsNotes: string;
  areasOfImprovement: string;
  actionPlanNotes: string;
  followUpRequired: boolean;
  createdAt: string;
}

export interface CreatePtmSessionDto {
  campusId: string;
  title: string;
  term: PtmAcademicTerm;
  academicYear: string;
  ptmDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  slotDurationMinutes?: number; // default 15
}

export interface GenerateTeacherSlotsDto {
  campusId: string;
  sessionId: string;
  teacherId: string;
  teacherName: string;
  subject: string;
}

export interface BookPtmSlotDto {
  campusId: string;
  slotId: string;
  parentId: string;
  parentName: string;
  studentId: string;
  studentName: string;
  meetingNotes?: string;
}

export interface RecordPtmFeedbackDto {
  campusId: string;
  slotId: string;
  studentId: string;
  teacherId: string;
  academicRating: PtmRating;
  conductRating: PtmRating;
  homeworkConsistency: PtmRating;
  strengthsNotes: string;
  areasOfImprovement: string;
  actionPlanNotes: string;
  followUpRequired?: boolean;
}

export interface SiblingPtmCoordinateRequestDto {
  campusId: string;
  sessionId: string;
  parentId: string;
  children: Array<{
    studentId: string;
    studentName: string;
    teacherId: string;
  }>;
}

export interface SiblingPtmCoordinateResultDto {
  parentId: string;
  isCoordinateSuccessful: boolean;
  suggestedSchedule: Array<{
    studentId: string;
    studentName: string;
    teacherId: string;
    teacherName: string;
    slotId: string;
    slotLabel: string;
    startTime: string;
    endTime: string;
  }>;
  message?: string;
}
