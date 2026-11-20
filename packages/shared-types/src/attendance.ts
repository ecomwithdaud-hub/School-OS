export type StudentAttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';

export interface StudentAttendanceRecord {
  id: string;
  enrollmentId: string;
  date: string; // YYYY-MM-DD
  status: StudentAttendanceStatus;
  markedByUserId: string;
  deviceTime: Date;
  clientEventId: string;
  lockedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceSubmissionDTO {
  sectionId: string;
  date: string; // YYYY-MM-DD
  rosterVersion: number;
  clientEventId: string; // UUID for offline deduplication
  deviceTimestamp: string;
  records: Array<{
    enrollmentId: string;
    status: StudentAttendanceStatus;
    remarks?: string;
  }>;
}
