import { Module, Global } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma.module';
import { ErrorMonitoringService } from './error-monitoring.service';
import { ObservabilityService } from './observability.service';
import { ObservabilityController } from './observability.controller';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [ObservabilityController],
  providers: [ErrorMonitoringService, ObservabilityService],
  exports: [ErrorMonitoringService, ObservabilityService],
})
export class ObservabilityModule {}
