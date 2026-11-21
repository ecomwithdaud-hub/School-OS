import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { DayOfWeek } from '@school-os/shared-types';

export class AssignSubstitutionDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  date!: string; // YYYY-MM-DD

  @IsInt()
  @Min(1)
  @Max(8)
  periodNumber!: number;

  @IsEnum(DayOfWeek)
  @IsNotEmpty()
  dayOfWeek!: DayOfWeek;

  @IsString()
  @IsNotEmpty()
  sectionId!: string;

  @IsString()
  @IsNotEmpty()
  sectionName!: string;

  @IsString()
  @IsNotEmpty()
  subjectName!: string;

  @IsString()
  @IsNotEmpty()
  roomName!: string;

  @IsString()
  @IsNotEmpty()
  absentTeacherId!: string;

  @IsString()
  @IsNotEmpty()
  absentTeacherName!: string;

  @IsString()
  @IsNotEmpty()
  substituteTeacherId!: string;

  @IsString()
  @IsNotEmpty()
  substituteTeacherName!: string;

  @IsString()
  @IsNotEmpty()
  reason!: string;
}
