export type CampusCode = 'BOYS' | 'GIRLS';
export type CampusScope = 'BOYS' | 'GIRLS' | 'BOTH';

export interface School {
  id: string;
  name: string;
  code: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Campus {
  id: string;
  schoolId: string;
  code: CampusCode;
  name: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AcademicSession {
  id: string;
  schoolId: string;
  campusId: string;
  sessionYear: string; // e.g. "2026-2027"
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
