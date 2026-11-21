import { ApiProperty } from '@nestjs/swagger';

export class SubmitPaymentReceiptDto {
  @ApiProperty({ example: 500000, description: 'Paid amount in integer paisa (e.g. Rs. 5,000 = 500000)' })
  amountPaisa!: number;

  @ApiProperty({ example: 'BANK_TRANSFER', enum: ['CASH', 'BANK_TRANSFER', 'MOBILE_WALLET'] })
  channel!: 'CASH' | 'BANK_TRANSFER' | 'MOBILE_WALLET';

  @ApiProperty({ example: 'FT-20261121-998877', description: 'Bank transfer reference or transaction ID' })
  referenceNo?: string;

  @ApiProperty({ example: 'receipts/2026-11/proof-xyz.png', description: 'Uploaded receipt document key in object storage' })
  proofDocumentKey?: string;
}

export class VerifyPaymentDto {
  @ApiProperty({ example: true, description: 'True to approve payment, False to reject' })
  approve!: boolean;

  @ApiProperty({ example: 'Screenshot is illegible or bank ref not found in statement', required: false })
  rejectionReason?: string;
}

export class CashDeskPaymentDto {
  @ApiProperty({ example: 'challan-uuid-1234', description: 'Challan ID being paid' })
  challanId!: string;

  @ApiProperty({ example: 600000, description: 'Collected cash in integer Paisa (e.g. Rs. 6,000 = 600000)' })
  amountPaisa!: number;

  @ApiProperty({ example: 'Tariq Mehmood (Accounts Cashier)', description: 'Name of cashier collecting physical cash' })
  collectedByStaff!: string;

  @ApiProperty({ example: 'Cash received over counter at Boys Campus accounts window', required: false })
  receiptNotes?: string;
}

