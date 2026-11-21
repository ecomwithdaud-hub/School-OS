import { ApiProperty } from '@nestjs/swagger';

export class RecordVehicleExpenseDto {
  @ApiProperty({ example: 'vehicle-uuid-1' })
  vehicleId!: string;

  @ApiProperty({ example: 'FUEL', enum: ['FUEL', 'MAINTENANCE', 'FITNESS_TOKEN'] })
  expenseType!: 'FUEL' | 'MAINTENANCE' | 'FITNESS_TOKEN';

  @ApiProperty({ example: 1800000, description: 'Expense amount in integer Paisa (e.g. Rs. 18,000 = 1800000)' })
  amountPaisa!: number;

  @ApiProperty({ example: 45450, description: 'Current odometer kilometer reading' })
  odometerKm!: number;

  @ApiProperty({ example: 65.5, description: 'Diesel liters filled', required: false })
  liters?: number;

  @ApiProperty({ example: 'PSO-CANTT-99881', description: 'Petrol pump fuel slip or workshop invoice' })
  receiptNo!: string;

  @ApiProperty({ example: '2026-11-21', description: 'Date of expenditure' })
  date!: string;

  @ApiProperty({ example: 'Full tank diesel from PSO Cantonment pump', required: false })
  notes?: string;
}
