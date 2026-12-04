import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: '03000000001', description: 'Pakistani mobile phone number' })
  @IsString()
  phone!: string;

  @ApiProperty({ example: 'Admin@12345', required: false, description: 'User account password' })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({ example: '123456', required: false, description: '6-digit OTP' })
  @IsOptional()
  @IsString()
  otp?: string;

  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxx]', required: false, description: 'Expo device push token' })
  @IsOptional()
  @IsString()
  pushToken?: string;

  @ApiProperty({ example: 'web', required: false, description: 'Client platform: web, ios, android' })
  @IsOptional()
  @IsString()
  platform?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Hashed refresh token' })
  @IsString()
  refreshToken!: string;
}

export class RegisterDeviceDto {
  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxx]', description: 'Expo device push token' })
  @IsString()
  pushToken!: string;

  @ApiProperty({ example: 'android', enum: ['android', 'ios', 'web'], description: 'Client operating system' })
  @IsString()
  platform!: string;

  @ApiProperty({ example: 'Samsung Galaxy A14 (Class 9 Teacher)', required: false, description: 'Friendly device name' })
  @IsOptional()
  @IsString()
  deviceName?: string;
}
