import { ApiProperty } from '@nestjs/swagger';
import { StaffCategory, StaffContractType } from '@school-os/shared-types';

export class CreateStaffDto {
  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', description: 'Campus UUID' })
  campusId!: string;

  @ApiProperty({ example: 'LCPHS-T-101', description: 'Unique Employee Code' })
  employeeCode!: string;

  @ApiProperty({ example: 'Muhammad Aslam', description: 'Staff Full Name' })
  fullName!: string;

  @ApiProperty({ example: '03001234567', description: 'Phone Number' })
  phone!: string;

  @ApiProperty({ example: '35201-1234567-1', required: false, description: 'CNIC' })
  cnic?: string;

  @ApiProperty({ example: 'Senior Physics Teacher', description: 'Designation' })
  designation!: string;

  @ApiProperty({ example: 'Academics', description: 'Department' })
  department: string = 'General';

  @ApiProperty({ example: 'TEACHING', enum: ['TEACHING', 'ADMIN', 'ACCOUNTS', 'AYAH', 'GUARD', 'SWEEPER', 'CANTEEN', 'DRIVER', 'LABOR'] })
  category: StaffCategory = StaffCategory.TEACHING;

  @ApiProperty({ example: 'PERMANENT', enum: ['PERMANENT', 'PROBATION', 'CONTRACT', 'DAILY_WAGE'], required: false })
  contractType?: StaffContractType = StaffContractType.PERMANENT;

  @ApiProperty({ example: 4500000, description: 'Base Salary in integer Paisa (e.g. 4500000 = Rs. 45,000.00)' })
  baseSalaryPaisa: number = 0;

  @ApiProperty({ example: '07:30', required: false, description: 'Shift start time (HH:mm)' })
  shiftStart?: string = '07:30';

  @ApiProperty({ example: '14:00', required: false, description: 'Shift end time (HH:mm)' })
  shiftEnd?: string = '14:00';

  @ApiProperty({ example: 'BIO-101', required: false, description: 'Biometric device enrollment ID' })
  biometricEnrollmentId?: string;
}
