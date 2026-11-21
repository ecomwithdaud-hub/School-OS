import { IsInt, IsMax, IsMin, IsOptional, IsString, Max, Min } from 'class-validator';

export class RecordTestScoreDto {
  @IsInt()
  @Min(0)
  @Max(25)
  testMarksUrdu!: number;

  @IsInt()
  @Min(0)
  @Max(25)
  testMarksEnglish!: number;

  @IsInt()
  @Min(0)
  @Max(25)
  testMarksMath!: number;

  @IsInt()
  @Min(0)
  @Max(25)
  testMarksScience!: number;

  @IsOptional()
  @IsString()
  interviewRemarks?: string;
}
