import { IsEmail, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { GraduationStream, AlumniPrivacy } from '@school-os/shared-types';

export class CreateAlumniProfileDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsOptional()
  @IsString()
  studentId?: string;

  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @IsString()
  @IsNotEmpty()
  matricRollNo!: string;

  @IsString()
  @IsNotEmpty()
  biseRegistrationNo!: string;

  @IsInt()
  @Min(1990)
  @Max(2030)
  graduationYear!: number;

  @IsEnum(GraduationStream)
  @IsNotEmpty()
  graduationStream!: GraduationStream;

  @IsInt()
  @Min(0)
  @Max(1200)
  matricMarks!: number;

  @IsString()
  @IsNotEmpty()
  matricGrade!: string;

  @IsString()
  @IsNotEmpty()
  currentDesignation!: string;

  @IsString()
  @IsNotEmpty()
  organization!: string;

  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsString()
  @IsNotEmpty()
  country!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsOptional()
  @IsEnum(AlumniPrivacy)
  privacy?: AlumniPrivacy;
}
