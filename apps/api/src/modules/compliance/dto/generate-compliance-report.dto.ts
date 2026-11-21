import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class GenerateComplianceReportDto {
  @IsUUID('4')
  @IsOptional()
  campusId?: string;

  @IsString()
  @IsNotEmpty()
  academicYear!: string;

  @IsBoolean()
  @IsNotEmpty()
  fireSafetyCertified!: boolean;

  @IsBoolean()
  @IsNotEmpty()
  buildingFitnessCertified!: boolean;

  @IsString()
  @IsOptional()
  inspectionDate?: string;
}
