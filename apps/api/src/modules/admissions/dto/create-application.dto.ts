import { IsEnum, IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';
import { QuotaCategory } from '@school-os/shared-types';

export class CreateAdmissionApplicationDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  academicSessionYear!: string; // e.g. "2026-2027"

  @IsString()
  @IsNotEmpty()
  targetGrade!: string; // e.g. "Grade 9 (Science)", "Nursery"

  @IsString()
  @IsNotEmpty()
  studentName!: string;

  @IsOptional()
  @IsString()
  studentNameUrdu?: string;

  @IsString()
  @IsNotEmpty()
  dateOfBirth!: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  gender!: 'MALE' | 'FEMALE';

  @IsString()
  @IsNotEmpty()
  bFormNumber!: string; // NADRA B-Form 13 digits

  @IsString()
  @IsNotEmpty()
  fatherName!: string;

  @IsString()
  @IsNotEmpty()
  fatherCnic!: string;

  @IsOptional()
  @IsString()
  fatherOccupation?: string;

  @IsString()
  @IsNotEmpty()
  guardianPhone!: string;

  @IsOptional()
  @IsString()
  guardianEmail?: string;

  @IsString()
  @IsNotEmpty()
  homeAddress!: string;

  @IsOptional()
  @IsString()
  cantonmentWard?: string;

  @IsOptional()
  @IsEnum(QuotaCategory)
  quotaCategory?: QuotaCategory;

  @IsOptional()
  @IsString()
  siblingStudentId?: string;

  @IsBoolean()
  guardianConsent!: boolean;
}
