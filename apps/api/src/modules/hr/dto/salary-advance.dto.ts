import { ApiProperty } from '@nestjs/swagger';

export class CreateSalaryAdvanceDto {
  @ApiProperty({ example: '11111111-2222-3333-4444-555555555555', description: 'Staff Profile UUID' })
  staffProfileId!: string;

  @ApiProperty({ example: 1500000, description: 'Requested Advance Amount in integer Paisa (e.g. 1500000 = Rs. 15,000.00)' })
  amountPaisa!: number;

  @ApiProperty({ example: 3, description: 'Number of recovery months (installments)', default: 1, required: false })
  recoveryMonths?: number = 1;

  @ApiProperty({ example: 'Urgent medical expenses for family member', description: 'Reason for salary advance' })
  reason!: string;
}
