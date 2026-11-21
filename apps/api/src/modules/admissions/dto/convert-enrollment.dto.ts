import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class ConvertEnrollmentDto {
  @IsOptional()
  @IsString()
  sectionId?: string;

  @IsOptional()
  @IsString()
  rollNumber?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  admissionFeePaisa?: number; // Integer Paisa (default 1,500,000 = Rs. 15,000)

  @IsOptional()
  @IsInt()
  @Min(0)
  securityDepositPaisa?: number; // Integer Paisa (default 1,000,000 = Rs. 10,000)

  @IsOptional()
  @IsInt()
  @Min(0)
  firstMonthTuitionPaisa?: number; // Integer Paisa (default 650,000 = Rs. 6,500)

  @IsOptional()
  @IsBoolean()
  postAdmissionGl?: boolean; // If true, posts balanced GL entry
}
