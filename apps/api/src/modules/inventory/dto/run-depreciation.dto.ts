import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class RunDepreciationDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsInt()
  @Min(2020)
  @Max(2050)
  fiscalYear!: number;

  @IsInt()
  @Min(1)
  @Max(12)
  fiscalMonth!: number;
}
