import { ApiProperty } from '@nestjs/swagger';

export class VerifyPassDto {
  @ApiProperty({ example: 'LCPHS-PASS-9F83A2BC', description: 'Scanned or manually entered pass code' })
  passCode!: string;

  @ApiProperty({ example: 'VERIFY', enum: ['VERIFY', 'REJECT'], default: 'VERIFY' })
  action: 'VERIFY' | 'REJECT' = 'VERIFY';

  @ApiProperty({ example: 'Photo or CNIC mismatch with authorized pickup person', required: false })
  rejectionReason?: string;
}
