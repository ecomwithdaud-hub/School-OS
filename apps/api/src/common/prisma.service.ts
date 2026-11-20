import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Runs an operation inside a PostgreSQL transaction with local RLS tenant/campus context set.
   * If schoolId is not provided, the context will not be set, guaranteeing fail-closed RLS behavior.
   */
  async withTenantContext<T>(
    schoolId: string,
    campusScope: 'BOYS' | 'GIRLS' | 'BOTH',
    fn: (tx: PrismaClient) => Promise<T>
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      // Set PostgreSQL session-local settings
      await tx.$executeRawUnsafe(`SET LOCAL app.school_id = '${schoolId}'`);
      await tx.$executeRawUnsafe(`SET LOCAL app.campus_scope = '${campusScope}'`);
      return fn(tx as unknown as PrismaClient);
    });
  }
}
