import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AlumniService } from './alumni.service';
import { CreateAlumniProfileDto } from './dto/create-alumni-profile.dto';
import { IssueCertificateDto } from './dto/issue-certificate.dto';
import { RecordDonationDto } from './dto/record-donation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import {
  Permission,
  GraduationStream,
  EndowmentFundType,
  FeatureModule,
} from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Alumni Network, Certificates & Endowment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.ALUMNI_AND_ENDOWMENT)
@Controller('alumni')
export class AlumniController {
  constructor(private readonly alumniService: AlumniService) {}

  @Post('profiles')
  @RequirePermission(Permission.ALUMNI_MANAGE)
  @ApiOperation({ summary: 'Register an alumni graduate profile' })
  async createProfile(@Body() dto: CreateAlumniProfileDto) {
    return this.alumniService.createProfile(dto);
  }

  @Get('profiles')
  @RequirePermission(Permission.ALUMNI_VIEW)
  @ApiOperation({ summary: 'List alumni graduate directory with batch filters' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'graduationYear', required: false, type: Number })
  @ApiQuery({ name: 'graduationStream', required: false, enum: GraduationStream })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getProfiles(
    @Query('campusId') campusId: string,
    @Query('graduationYear') graduationYear?: number,
    @Query('graduationStream') graduationStream?: GraduationStream,
    @Query('search') search?: string,
  ) {
    return this.alumniService.getProfiles(campusId, {
      graduationYear,
      graduationStream,
      search,
    });
  }

  @Get('profiles/:id')
  @RequirePermission(Permission.ALUMNI_VIEW)
  @ApiOperation({ summary: 'Get single alumni profile with donation history' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async getProfileById(
    @Query('campusId') campusId: string,
    @Param('id') id: string,
  ) {
    return this.alumniService.getProfileById(campusId, id);
  }

  @Post('certificates')
  @RequirePermission(Permission.CERTIFICATE_ISSUE)
  @ApiOperation({ summary: 'Issue School Leaving (SLC) or Character Certificate with cryptographic QR' })
  async issueCertificate(
    @Body() dto: IssueCertificateDto,
    @CurrentUser() user: UserContext,
  ) {
    return this.alumniService.issueCertificate(dto, {
      id: user.userId,
      name: `${user.roles[0]?.role || 'Staff'} Officer`,
    });
  }

  @Get('certificates')
  @RequirePermission(Permission.CERTIFICATE_VERIFY)
  @ApiOperation({ summary: 'List issued certificates for a campus' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'studentId', required: false, type: String })
  async getCertificates(
    @Query('campusId') campusId: string,
    @Query('studentId') studentId?: string,
  ) {
    return this.alumniService.getCertificates(campusId, studentId);
  }

  @Public()
  @Get('certificates/verify/:certificateNumber')
  @ApiOperation({ summary: 'Publicly verify authenticity of an issued certificate via QR hash' })
  @ApiQuery({ name: 'hash', required: false, type: String })
  async verifyCertificate(
    @Param('certificateNumber') certificateNumber: string,
    @Query('hash') hash?: string,
  ) {
    return this.alumniService.verifyCertificate(certificateNumber, hash);
  }

  @Post('donations')
  @RequirePermission(Permission.ENDOWMENT_DONATE)
  @ApiOperation({ summary: 'Record endowment donation with balanced double-entry general ledger voucher' })
  async recordDonation(@Body() dto: RecordDonationDto) {
    return this.alumniService.recordDonation(dto);
  }

  @Get('donations')
  @RequirePermission(Permission.ENDOWMENT_VIEW)
  @ApiOperation({ summary: 'List endowment fund donations' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'fundType', required: false, enum: EndowmentFundType })
  async getDonations(
    @Query('campusId') campusId: string,
    @Query('fundType') fundType?: EndowmentFundType,
  ) {
    return this.alumniService.getDonations(campusId, fundType);
  }

  @Get('endowment-summary')
  @RequirePermission(Permission.ENDOWMENT_VIEW)
  @ApiOperation({ summary: 'Get total endowment fund metrics and fund allocation breakdown' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async getEndowmentSummary(@Query('campusId') campusId: string) {
    return this.alumniService.getEndowmentSummary(campusId);
  }
}
