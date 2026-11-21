import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { PtmAcademicTerm } from '@school-os/shared-types';

export class CreatePtmSessionDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsEnum(PtmAcademicTerm)
  @IsNotEmpty()
  term!: PtmAcademicTerm;

  @IsString()
  @IsNotEmpty()
  academicYear!: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'ptmDate must be YYYY-MM-DD' })
  @IsNotEmpty()
  ptmDate!: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'startTime must be HH:mm' })
  @IsNotEmpty()
  startTime!: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'endTime must be HH:mm' })
  @IsNotEmpty()
  endTime!: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(60)
  slotDurationMinutes?: number;
}
