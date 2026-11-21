import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { DayOfWeek, PeriodType } from '@school-os/shared-types';

export class TimetableEntryItemDto {
  dayOfWeek!: DayOfWeek;
  periodNumber!: number;
  subjectCode!: string;
  subjectName!: string;
  teacherId!: string;
  teacherName!: string;
  roomId!: string;
  roomName!: string;
  periodType?: PeriodType;
  isLabPeriod?: boolean;
}

export class BulkScheduleTimetableDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  academicYear!: string;

  @IsString()
  @IsNotEmpty()
  sectionId!: string;

  @IsString()
  @IsNotEmpty()
  sectionName!: string;

  @IsArray()
  entries!: TimetableEntryItemDto[];
}
