import { z } from 'zod';
import { PakistaniPhoneSchema } from './auth';

export const StudentGenderEnum = z.enum(['MALE', 'FEMALE']);
export const GuardianRelationEnum = z.enum(['FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'OTHER']);
export const CampusCodeEnum = z.enum(['BOYS', 'GIRLS']);

export const CsvStudentRowSchema = z.object({
  admissionNo: z.string().min(1, 'Admission number is required'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD'),
  gender: StudentGenderEnum,
  campusCode: CampusCodeEnum,
  gradeTier: z.string().min(1, 'Grade is required (e.g. G1, G9, PG)'),
  sectionName: z.string().min(1, 'Section name is required (e.g. A, B)'),
  rollNo: z.string().min(1, 'Roll number is required'),
  guardianPhone: PakistaniPhoneSchema,
  guardianRelation: GuardianRelationEnum.default('FATHER'),
  guardianName: z.string().min(2, 'Guardian name is required'),
  bFormNo: z.string().optional(),
  bloodGroup: z.string().optional(),
});

export type CsvStudentRow = z.infer<typeof CsvStudentRowSchema>;

export interface CsvImportReport {
  totalRows: number;
  validRowsCount: number;
  errorRowsCount: number;
  errors: Array<{
    rowNumber: number;
    admissionNo?: string;
    errors: string[];
  }>;
  dryRun: boolean;
  insertedCount: number;
}
