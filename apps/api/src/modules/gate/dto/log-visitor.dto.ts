import { ApiProperty } from '@nestjs/swagger';

export class LogVisitorDto {
  @ApiProperty({ example: 'Tariq Mehmood', description: 'Visitor full name' })
  visitorName!: string;

  @ApiProperty({ example: '00000-0000000-1', required: false, description: 'National identity CNIC' })
  cnic?: string;

  @ApiProperty({ example: '+923001234567', required: false, description: 'Mobile contact number' })
  phone?: string;

  @ApiProperty({ example: 'Meeting with Vice Principal regarding admission inquiry', description: 'Visit purpose' })
  purpose!: string;

  @ApiProperty({ example: 'LEA-4921', required: false, description: 'Vehicle registration number' })
  vehicleNo?: string;

  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', required: false, description: 'Associated student UUID if applicable' })
  studentId?: string;
}
