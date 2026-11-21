import { ApiProperty } from '@nestjs/swagger';

export class GeneratePayrollDto {
  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', required: false, description: 'Campus UUID (optional; omit for all campuses)' })
  campusId?: string;

  @ApiProperty({ example: '2026-11', description: 'Billing Month (YYYY-MM)' })
  billingMonth!: string;
}
