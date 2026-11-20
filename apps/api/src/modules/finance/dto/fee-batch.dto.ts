import { ApiProperty } from '@nestjs/swagger';

export class FeeRuleConfigDto {
  @ApiProperty({ example: 600000, description: 'Base tuition fee in integer paisa (e.g. Rs. 6,000 = 600000)' })
  tuitionFeePaisa!: number;

  @ApiProperty({ example: 50000, description: 'Lab fee in integer paisa (e.g. Rs. 500 = 50000)', default: 0 })
  labFeePaisa: number = 0;

  @ApiProperty({ example: 25, description: 'Sibling discount percentage for younger children (0 to 100)', default: 25 })
  siblingDiscountPercent: number = 25;

  @ApiProperty({ example: 30000, description: 'Late fine in integer paisa after due date (e.g. Rs. 300 = 30000)', default: 30000 })
  lateFinePaisa: number = 30000;
}

export class PreviewFeeBatchDto {
  @ApiProperty({ example: '2026-11', description: 'Billing month (YYYY-MM)' })
  billingMonth!: string;

  @ApiProperty({ example: '2026-11-15', description: 'Challan due date (YYYY-MM-DD)' })
  dueDate!: string;

  @ApiProperty({ example: 'Generate November 2026 tuition with 25% sibling discount', required: false })
  promptText?: string;

  @ApiProperty({ type: FeeRuleConfigDto, description: 'Deterministic fee rules' })
  rules!: FeeRuleConfigDto;

  @ApiProperty({
    example: 'BATCH-2026-11-NOV',
    description: 'Unique client idempotency key to prevent double minting',
  })
  idempotencyKey!: string;
}

export class MintFeeBatchDto extends PreviewFeeBatchDto {}
