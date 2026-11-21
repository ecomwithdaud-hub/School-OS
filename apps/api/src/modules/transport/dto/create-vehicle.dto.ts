import { ApiProperty } from '@nestjs/swagger';
import { VehicleType } from '@school-os/shared-types';

export class CreateVehicleDto {
  @ApiProperty({ example: 'campus-boys-uuid' })
  campusId!: string;

  @ApiProperty({ example: 'LEA-26-8910', description: 'Registration license plate number' })
  registrationNo!: string;

  @ApiProperty({ example: 'Isuzu NPR 50-Seater Deluxe' })
  model!: string;

  @ApiProperty({ example: 'BUS', enum: ['BUS', 'COASTER', 'VAN'] })
  type!: VehicleType;

  @ApiProperty({ example: 50, description: 'Seating capacity for students' })
  seatingCapacity!: number;

  @ApiProperty({ example: 'Ustad Shaukat Ali', required: false })
  driverName?: string;

  @ApiProperty({ example: '+923001234567', required: false })
  driverPhone?: string;

  @ApiProperty({ example: '00000-0000000-1', required: false })
  driverCnic?: string;

  @ApiProperty({ example: 'Baji Farzana (Junior Campus Ayah)', required: false })
  conductorName?: string;

  @ApiProperty({ example: '+923019876543', required: false })
  conductorPhone?: string;

  @ApiProperty({ example: '2027-11-30', description: 'Punjab Motor Vehicle Fitness Certificate Expiry' })
  fitnessExpiry!: string;

  @ApiProperty({ example: 45200, required: false })
  odometerKm?: number;
}
