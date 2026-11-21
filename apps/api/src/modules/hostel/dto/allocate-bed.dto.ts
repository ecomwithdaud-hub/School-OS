import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class AllocateBedDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  roomId!: string;

  @IsString()
  @IsNotEmpty()
  bedLabel!: string;

  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsString()
  @IsNotEmpty()
  studentName!: string;

  @IsString()
  @IsNotEmpty()
  admissionNumber!: string;

  @IsString()
  @IsNotEmpty()
  gradeTier!: string;

  @IsString()
  @IsNotEmpty()
  checkInDate!: string; // YYYY-MM-DD

  @IsOptional()
  @IsInt()
  @Min(0)
  monthlyHostelFeePaisa?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  monthlyMessFeePaisa?: number;
}
