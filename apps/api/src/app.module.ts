import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaService } from './common/prisma.service';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { StudentsModule } from './modules/students/students.module';
import { FamiliesModule } from './modules/families/families.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { FinanceModule } from './modules/finance/finance.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { ChatModule } from './modules/chat/chat.module';
import { GateModule } from './modules/gate/gate.module';
import { HrModule } from './modules/hr/hr.module';
import { RulesModule } from './modules/rules/rules.module';
import { AcademicsModule } from './modules/academics/academics.module';
import { TransportModule } from './modules/transport/transport.module';
import { LibraryModule } from './modules/library/library.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AdmissionsModule } from './modules/admissions/admissions.module';
import { TimetableModule } from './modules/timetable/timetable.module';
import { HostelModule } from './modules/hostel/hostel.module';
import { AlumniModule } from './modules/alumni/alumni.module';
import { PtmModule } from './modules/ptm/ptm.module';
import { ComplianceModule } from './modules/compliance/compliance.module';
import { TenancyModule } from './modules/tenancy/tenancy.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RbacGuard } from './common/guards/rbac.guard';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { StructuredLoggingInterceptor } from './common/interceptors/structured-logging.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HealthModule,
    AuthModule,
    StudentsModule,
    FamiliesModule,
    AttendanceModule,
    NotificationsModule,
    FinanceModule,
    AnnouncementsModule,
    ChatModule,
    GateModule,
    HrModule,
    RulesModule,
    AcademicsModule,
    TransportModule,
    LibraryModule,
    InventoryModule,
    AdmissionsModule,
    TimetableModule,
    HostelModule,
    AlumniModule,
    PtmModule,
    ComplianceModule,
    TenancyModule,
    ObservabilityModule,
  ],
  providers: [
    PrismaService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: StructuredLoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
  exports: [PrismaService],
})
export class AppModule {}
