import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('System')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check API and service health status' })
  @ApiResponse({ status: 200, description: 'Service is operational' })
  check() {
    return {
      status: 'ok',
      service: 'school-os-api',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('dr')
  @ApiOperation({ summary: 'Check disaster recovery verification status' })
  @ApiResponse({ status: 200, description: 'Disaster recovery verification status' })
  checkDr() {
    return {
      status: 'NOT_VERIFIED',
      message: 'RESTORE NOT VERIFIED. A real physical restore has not been executed in this environment.',
      timestamp: new Date().toISOString(),
    };
  }
}
