import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class GenerateMeritListDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  academicSessionYear!: string;

  @IsString()
  @IsNotEmpty()
  targetGrade!: string;

  @IsOptional()
  @IsInt()
  @Min(33)
  @Max(100)
  minimumPassingPercentage?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  totalSeatsAvailable?: number;
}
