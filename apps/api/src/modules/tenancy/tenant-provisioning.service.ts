import { Injectable, Logger, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ProvisionSchoolDto } from './dto/provision-school.dto';
import { DEFAULT_STAGING_FEATURE_FLAGS } from '@school-os/shared-types';

@Injectable()
export class TenantProvisioningService {
  private readonly logger = new Logger(TenantProvisioningService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Provisions a completely new, empty school tenant with isolated database settings.
   */
  async provisionNewSchool(dto: ProvisionSchoolDto) {
    // Check if code already exists
    const existing = await this.prisma.school.findFirst({
      where: { code: dto.code.toUpperCase() },
    });

    if (existing) {
      throw new ConflictException(`School with code '${dto.code}' already exists`);
    }

    const school = await this.prisma.school.create({
      data: {
        code: dto.code.toUpperCase(),
        name: dto.name,
      },
    });

    // Create default isolated SchoolSettings
    const settings = await this.prisma.schoolSettings.create({
      data: {
        schoolId: school.id,
        schoolName: dto.name,
        schoolNameUrdu: dto.nameUrdu || dto.name,
        schoolCode: dto.code.toUpperCase(),
        address: 'Plot 0, Sector 0, Staging Area',
        bankName: 'DEMO BANK LTD',
        branchName: 'Cantonment Branch',
        accountTitle: `${dto.name.toUpperCase()} FEE COLLECTION`,
        accountNumber: 'DEMO-0000-0000000000',
        iban: 'PK00DEMO0000000000000000',
        currency: dto.currency || 'PKR',
        timezone: dto.timezone || 'Asia/Karachi',
        brandingConfig: dto.brandingConfig || {
          primaryColor: '#0f172a',
          secondaryColor: '#4f46e5',
          logoUrl: '/logos/school-default.png',
          motto: 'Excellence in Education',
        },
        featureFlags: DEFAULT_STAGING_FEATURE_FLAGS,
      },
    });

    // Create default Campuses (Boys, Girls)
    const boysCampus = await this.prisma.campus.create({
      data: {
        schoolId: school.id,
        code: 'BOYS',
        name: `${dto.name} (Boys Campus)`,
        address: 'Main Wing, Campus A',
      },
    });

    const girlsCampus = await this.prisma.campus.create({
      data: {
        schoolId: school.id,
        code: 'GIRLS',
        name: `${dto.name} (Girls Campus)`,
        address: 'Junior & Senior Wing, Campus B',
      },
    });

    // Create initial Academic Session
    const session = await this.prisma.academicSession.create({
      data: {
        schoolId: school.id,
        campusId: boysCampus.id,
        sessionYear: '2026-2027',
        startDate: new Date('2026-08-01'),
        endDate: new Date('2027-05-31'),
        isActive: true,
      },
    });

    this.logger.log(`Provisioned new isolated school tenant: ${dto.name} [${school.id}]`);

    return {
      schoolId: school.id,
      code: school.code,
      name: school.name,
      campuses: [
        { id: boysCampus.id, code: boysCampus.code, name: boysCampus.name },
        { id: girlsCampus.id, code: girlsCampus.code, name: girlsCampus.name },
      ],
      academicSessionId: session.id,
      settings: {
        currency: settings.currency,
        timezone: settings.timezone,
        branding: settings.brandingConfig,
        featureFlags: settings.featureFlags,
      },
    };
  }

  /**
   * Retrieves dynamic school settings for the current authenticated user's school.
   */
  async getSchoolSettings(schoolId: string) {
    const settings = await this.prisma.schoolSettings.findUnique({
      where: { schoolId },
      include: { school: true },
    });

    if (!settings) {
      throw new NotFoundException(`Settings not found for school ID ${schoolId}`);
    }

    return {
      schoolId: settings.schoolId,
      name: settings.schoolName,
      nameUrdu: settings.schoolNameUrdu,
      code: settings.schoolCode,
      address: settings.address,
      currency: settings.currency,
      timezone: settings.timezone,
      branding: settings.brandingConfig,
      bankDetails: {
        bankName: settings.bankName,
        branchName: settings.branchName,
        accountTitle: settings.accountTitle,
        accountNumber: settings.accountNumber,
        iban: settings.iban,
      },
      lateFeeFinePaisa: settings.lateFeeFinePaisa,
      statutoryStrThreshold: settings.statutoryStrThreshold,
      concessionQuotaMinPct: settings.concessionQuotaMinPct,
      featureFlags: settings.featureFlags,
    };
  }
}
