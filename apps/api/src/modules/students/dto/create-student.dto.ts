import { ApiProperty } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({ example: 'LCPHS-2026-001', description: 'Unique admission number' })
  admissionNo!: string;

  @ApiProperty({ example: 'Muhammad Ali', description: 'Full student name' })
  fullName!: string;

  @ApiProperty({ example: '2012-05-14', description: 'Date of birth (YYYY-MM-DD)' })
  dateOfBirth!: string;

  @ApiProperty({ example: 'MALE', enum: ['MALE', 'FEMALE'] })
  gender!: 'MALE' | 'FEMALE';

  @ApiProperty({ example: 'BOYS', enum: ['BOYS', 'GIRLS'] })
  campusCode!: 'BOYS' | 'GIRLS';

  @ApiProperty({ example: 'G9', description: 'Grade level tier (e.g. PG, NUR, PREP, G1..G10)' })
  gradeTier!: string;

  @ApiProperty({ example: 'A', description: 'Section name (e.g. A, B)' })
  sectionName!: string;

  @ApiProperty({ example: '14', description: 'Class roll number' })
  rollNo!: string;

  @ApiProperty({ example: '03001234567', description: 'Guardian primary mobile number' })
  guardianPhone!: string;

  @ApiProperty({ example: 'Tariq Ali', description: 'Guardian full name' })
  guardianName!: string;

  @ApiProperty({ example: 'FATHER', enum: ['FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'OTHER'] })
  guardianRelation!: 'FATHER' | 'MOTHER' | 'LEGAL_GUARDIAN' | 'OTHER';

  @ApiProperty({ example: '35201-1234567-1', required: false, description: 'Child B-Form number' })
  bFormNo?: string;

  @ApiProperty({ example: 'B+', required: false, description: 'Blood group' })
  bloodGroup?: string;

  @ApiProperty({ example: 'None', required: false, description: 'Medical notes' })
  medicalNotes?: string;
}
