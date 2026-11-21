import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PtmRating } from '@school-os/shared-types';

export class RecordPtmFeedbackDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  slotId!: string;

  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsString()
  @IsNotEmpty()
  teacherId!: string;

  @IsEnum(PtmRating)
  @IsNotEmpty()
  academicRating!: PtmRating;

  @IsEnum(PtmRating)
  @IsNotEmpty()
  conductRating!: PtmRating;

  @IsEnum(PtmRating)
  @IsNotEmpty()
  homeworkConsistency!: PtmRating;

  @IsString()
  @IsNotEmpty()
  strengthsNotes!: string;

  @IsString()
  @IsNotEmpty()
  areasOfImprovement!: string;

  @IsString()
  @IsNotEmpty()
  actionPlanNotes!: string;

  @IsOptional()
  @IsBoolean()
  followUpRequired?: boolean;
}
