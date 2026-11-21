import { ApiProperty } from '@nestjs/swagger';

export class ReturnBookLoanDto {
  @ApiProperty({ example: 'loan-uuid-1' })
  loanId!: string;

  @ApiProperty({ example: 'GOOD', enum: ['GOOD', 'DAMAGED', 'LOST'], required: false })
  returnCondition?: 'GOOD' | 'DAMAGED' | 'LOST';

  @ApiProperty({ example: true, description: 'Whether overdue fine or penalty was collected in cash at desk', required: false })
  finePaidCash?: boolean;

  @ApiProperty({ example: 50000, description: 'Lost book replacement cost in integer Paisa', required: false })
  lostPenaltyPaisa?: number;

  @ApiProperty({ example: 'Returned in clean condition', required: false })
  notes?: string;
}
