import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: '03000000001', description: 'Pakistani mobile phone number' })
  phone!: string;

  @ApiProperty({ example: 'Admin@12345', required: false, description: 'User account password' })
  password?: string;

  @ApiProperty({ example: '123456', required: false, description: '6-digit OTP' })
  otp?: string;

  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxx]', required: false, description: 'Expo device push token' })
  pushToken?: string;

  @ApiProperty({ example: 'web', required: false, description: 'Client platform: web, ios, android' })
  platform?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Hashed refresh token' })
  refreshToken!: string;
}

export class RegisterDeviceDto {
  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxx]', description: 'Expo device push token' })
  pushToken!: string;

  @ApiProperty({ example: 'android', enum: ['android', 'ios', 'web'], description: 'Client operating system' })
  platform!: string;

  @ApiProperty({ example: 'Samsung Galaxy A14 (Class 9 Teacher)', required: false, description: 'Friendly device name' })
  deviceName?: string;
}
