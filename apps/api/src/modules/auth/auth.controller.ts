import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, RegisterDeviceDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserContext } from '@school-os/rbac';

@ApiTags('Authentication & Identity')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in using Pakistani mobile number with Password or OTP' })
  @ApiResponse({ status: 200, description: 'Authentication successful with access & refresh tokens' })
  @ApiResponse({ status: 400, description: 'Invalid input parameters or phone format' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or expired OTP' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token and issue new access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Token expired or reuse compromised' })
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sign out and revoke active refresh tokens' })
  async logout(
    @CurrentUser('userId') userId: string,
    @Body() dto: { refreshToken?: string }
  ) {
    return this.authService.logout(userId, dto?.refreshToken);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user profile, roles, and school context' })
  async getProfile(@CurrentUser('userId') userId: string) {
    return this.authService.getProfile(userId);
  }

  @Post('devices')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register mobile device for push notifications and session tracking' })
  async registerDevice(
    @CurrentUser('userId') userId: string,
    @Body() dto: RegisterDeviceDto
  ) {
    return this.authService.registerDevice(userId, dto);
  }

  @Get('devices')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all active registered mobile devices for current user' })
  async listDevices(@CurrentUser('userId') userId: string) {
    return this.authService.listDevices(userId);
  }

  @Delete('devices/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remote sign-out: Revoke mobile device and its active sessions' })
  async revokeDevice(
    @CurrentUser('userId') userId: string,
    @Param('id') deviceId: string
  ) {
    return this.authService.revokeDevice(userId, deviceId);
  }
}
