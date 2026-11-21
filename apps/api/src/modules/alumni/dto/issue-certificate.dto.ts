import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CertificateType, CertificateConduct } from '@school-os/shared-types';

export class IssueCertificateDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsEnum(CertificateType)
  @IsNotEmpty()
  certificateType!: CertificateType;

  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsString()
  @IsNotEmpty()
  studentName!: string;

  @IsString()
  @IsNotEmpty()
  fatherName!: string;

  @IsString()
  @IsNotEmpty()
  admissionNumber!: string;

  @IsString()
  @IsNotEmpty()
  matricRollNo!: string;

  @IsString()
  @IsNotEmpty()
  admissionDate!: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  leavingDate!: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  leavingReason!: string;

  @IsEnum(CertificateConduct)
  @IsNotEmpty()
  conduct!: CertificateConduct;

  @IsOptional()
  @IsString()
  biseLahoreMarks?: string;
}
