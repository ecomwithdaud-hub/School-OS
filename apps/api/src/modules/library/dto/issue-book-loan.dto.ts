import { ApiProperty } from '@nestjs/swagger';
import { BorrowerType } from '@school-os/shared-types';

export class IssueBookLoanDto {
  @ApiProperty({ example: 'ACC-BC-2026-0042', description: 'Accession number or barcode of book copy' })
  accessionNo!: string;

  @ApiProperty({ example: 'STUDENT', enum: BorrowerType })
  borrowerType!: BorrowerType;

  @ApiProperty({ example: 'std-uuid-or-staff-uuid', description: 'Student ID or Staff Profile ID' })
  borrowerId!: string;

  @ApiProperty({ example: 14, description: 'Loan duration in days (Default: 14 for students, 30 for staff)', required: false })
  loanDurationDays?: number;
}
