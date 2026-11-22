import { Module } from '@nestjs/common';
import { TenancyController } from './tenancy.controller';
import { TenantProvisioningService } from './tenant-provisioning.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [TenancyController],
  providers: [TenantProvisioningService, PrismaService],
  exports: [TenantProvisioningService],
})
export class TenancyModule {}
