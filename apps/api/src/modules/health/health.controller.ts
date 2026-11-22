import { Controller, Get, Optional, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrismaService } from '../../common/prisma.service';

@ApiTags('System')
@Controller('health')
export class HealthController {
  constructor(
    @Optional() private readonly prisma?: PrismaService,
  ) {}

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

  @Get('live')
  @ApiOperation({ summary: 'Kubernetes/Container liveness probe' })
  @ApiResponse({ status: 200, description: 'Application process is alive' })
  checkLiveness() {
    const memory = process.memoryUsage();
    return {
      status: 'ok',
      alive: true,
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsageMb: {
        rss: Math.round(memory.rss / (1024 * 1024)),
        heapUsed: Math.round(memory.heapUsed / (1024 * 1024)),
        heapTotal: Math.round(memory.heapTotal / (1024 * 1024)),
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Kubernetes/Container readiness probe' })
  @ApiResponse({ status: 200, description: 'Application is ready to accept traffic' })
  async checkReadiness() {
    let dbStatus = 'connected';

    if (this.prisma) {
      try {
        await this.prisma.$queryRaw`SELECT 1`;
      } catch (err: any) {
        dbStatus = 'disconnected';
        throw new ServiceUnavailableException({
          status: 'error',
          ready: false,
          database: 'disconnected',
          error: err.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      status: 'ok',
      ready: true,
      database: dbStatus,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('startup')
  @ApiOperation({ summary: 'Kubernetes/Container startup probe' })
  @ApiResponse({ status: 200, description: 'Application startup completed' })
  checkStartup() {
    return {
      status: 'ok',
      booted: true,
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('dr')
  @ApiOperation({ summary: 'Check disaster recovery verification status' })
  @ApiResponse({ status: 200, description: 'Disaster recovery verification status' })
  checkDr() {
    return {
      status: 'NOT_VERIFIED',
      verified: false,
      lastRestoreDate: null,
      message: 'RESTORE NOT VERIFIED. A real physical restore has not been executed in this environment. Run a verified restore test before production deployment.',
      timestamp: new Date().toISOString(),
    };
  }
}
