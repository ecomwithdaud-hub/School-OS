import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateAdmissionApplicationDto } from './dto/create-application.dto';
import { ScheduleTestDto } from './dto/schedule-test.dto';
import { RecordTestScoreDto } from './dto/record-test-score.dto';
import { GenerateMeritListDto } from './dto/generate-merit-list.dto';
import { ConvertEnrollmentDto } from './dto/convert-enrollment.dto';
import { UserContext } from '@school-os/rbac';
import {
  AdmissionApplicationDto,
  AdmissionStatus,
  QuotaCategory,
  MeritListResultDto,
  EnrollmentConversionResultDto,
} from '@school-os/shared-types';

@Injectable()
export class AdmissionsService {
  private readonly logger = new Logger(AdmissionsService.name);

  // Standard Admission Fee Structure in Integer Paisa
  private readonly DEFAULT_ADMISSION_FEE_PAISA = 1500000; // Rs. 15,000
  private readonly DEFAULT_SECURITY_DEPOSIT_PAISA = 1000000; // Rs. 10,000 (Refundable)
  private readonly DEFAULT_FIRST_MONTH_TUITION_PAISA = 650000; // Rs. 6,500

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper: Ensure Chart of Account exists
   */
  private async ensureAccount(
    schoolId: string,
    accountCode: string,
    name: string,
    type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE'
  ) {
    let acc = await this.prisma.chartOfAccount.findUnique({
      where: {
        schoolId_accountCode: {
          schoolId,
          accountCode,
        },
      },
    });

    if (!acc) {
      acc = await this.prisma.chartOfAccount.create({
        data: {
          schoolId,
          accountCode,
          name,
          accountType: type as any,
        },
      });
    }

    return acc;
  }

  /**
   * Helper: Ensure Default Fee Head exists
   */
  private async ensureFeeHead(schoolId: string, name: string) {
    let head = await this.prisma.feeHead.findFirst({
      where: { schoolId, name },
    });
    if (!head) {
      head = await this.prisma.feeHead.create({
        data: {
          schoolId,
          name,
          code: name.toUpperCase().replace(/[^A-Z0-9]/g, '_'),
          isMandatory: true,
        },
      });
    }
    return head;
  }

  /**
   * Registers a new student admission application with auto-minted application number and sibling detection
   */
  async createApplication(
    user: UserContext,
    dto: CreateAdmissionApplicationDto
  ): Promise<AdmissionApplicationDto> {
    if (dto.guardianConsent !== true) {
      throw new BadRequestException('Guardian consent is mandatory for child data admission processing');
    }

    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    // Generate unique Application Number: APP-YYYY-XXXX
    const yearMatch = dto.academicSessionYear.match(/\d{4}/);
    const year = yearMatch ? yearMatch[0] : new Date().getFullYear().toString();
    const count = await this.prisma.admissionApplication.count({
      where: {
        schoolId: user.schoolId,
        academicSessionYear: dto.academicSessionYear,
      },
    });
    const seq = String(count + 1).padStart(4, '0');
    const applicationNumber = `APP-${year}-${seq}`;

    // Sibling detection: Check if father's CNIC matches an existing student guardian
    // CRITICAL (Item 5): Auto-detection generates a suggestion only (suggestedSiblingStudentId)
    // Sibling concession quota and confirmed link require explicit Campus Admin confirmation.
    let siblingStudentId = dto.siblingStudentId || null;
    let suggestedSiblingStudentId: string | null = null;
    let quota = dto.quotaCategory || QuotaCategory.OPEN_MERIT;

    if (!siblingStudentId) {
      const existingGuardian = await this.prisma.guardian.findFirst({
        where: {
          cnic: dto.fatherCnic,
        },
        include: {
          studentGuardians: {
            include: { student: true },
          },
        },
      });

      if (existingGuardian && existingGuardian.studentGuardians.length > 0) {
        suggestedSiblingStudentId = existingGuardian.studentGuardians[0].studentId;
        this.logger.log(
          `Auto-suggested enrolled sibling for application ${applicationNumber}: suggestedSiblingStudentId=${suggestedSiblingStudentId} (requires campus admin confirmation)`
        );
      }
    }

    const app = await this.prisma.admissionApplication.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        applicationNumber,
        academicSessionYear: dto.academicSessionYear,
        targetGrade: dto.targetGrade,
        studentName: dto.studentName,
        studentNameUrdu: dto.studentNameUrdu || null,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender as any,
        bFormNumber: dto.bFormNumber,
        fatherName: dto.fatherName,
        fatherCnic: dto.fatherCnic,
        fatherOccupation: dto.fatherOccupation || null,
        guardianPhone: dto.guardianPhone,
        guardianEmail: dto.guardianEmail || null,
        homeAddress: dto.homeAddress,
        cantonmentWard: dto.cantonmentWard || null,
        quotaCategory: quota as any,
        siblingStudentId,
        suggestedSiblingStudentId,
        isSiblingConfirmed: false,
        status: AdmissionStatus.APPLIED as any,
      },
      include: {
        campus: { select: { name: true } },
      },
    });

    this.logger.log(
      `Admission application created: number=${app.applicationNumber}, student="${app.studentName}", grade="${app.targetGrade}"`
    );

    return this.mapToDto(app);
  }

  /**
   * Lists admission applications with optional filters
   */
  async listApplications(
    user: UserContext,
    campusId?: string,
    sessionYear?: string,
    targetGrade?: string,
    status?: AdmissionStatus,
    search?: string
  ): Promise<AdmissionApplicationDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;
    if (sessionYear) where.academicSessionYear = sessionYear;
    if (targetGrade) where.targetGrade = targetGrade;
    if (status) where.status = status as any;
    if (search) {
      where.OR = [
        { studentName: { contains: search, mode: 'insensitive' } },
        { applicationNumber: { contains: search, mode: 'insensitive' } },
        { fatherName: { contains: search, mode: 'insensitive' } },
        { bFormNumber: { contains: search, mode: 'insensitive' } },
        { fatherCnic: { contains: search, mode: 'insensitive' } },
      ];
    }

    const apps = await this.prisma.admissionApplication.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        campus: { select: { name: true } },
      },
    });

    return apps.map((a) => this.mapToDto(a));
  }

  /**
   * Gets single application by ID
   */
  async getApplicationById(user: UserContext, id: string): Promise<AdmissionApplicationDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id },
      include: { campus: { select: { name: true } } },
    });

    if (!app || app.schoolId !== user.schoolId) {
      throw new NotFoundException(`Admission application with ID ${id} not found`);
    }

    return this.mapToDto(app);
  }

  /**
   * Schedules entrance assessment test & mints roll number
   */
  async scheduleTest(user: UserContext, applicationId: string, dto: ScheduleTestDto): Promise<AdmissionApplicationDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: { campus: true },
    });
    if (!app || app.schoolId !== user.schoolId) {
      throw new NotFoundException(`Application with ID ${applicationId} not found`);
    }

    // Mint Roll Number: ROLL-<GRADE_CODE>-<SEQ>
    const gradeCode = app.targetGrade.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
    const seq = app.applicationNumber.split('-').pop() || '0001';
    const testRollNumber = `ROLL-${gradeCode}-${seq}`;

    const updated = await this.prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        testRollNumber,
        testDate: new Date(dto.testDate),
        testRoom: dto.testRoom,
        status: AdmissionStatus.TEST_SCHEDULED as any,
      },
      include: { campus: { select: { name: true } } },
    });

    this.logger.log(`Test scheduled for app ${app.applicationNumber}: roll=${testRollNumber}, room="${dto.testRoom}"`);

    return this.mapToDto(updated);
  }

  /**
   * Records entrance assessment test scores and marks status as TEST_COMPLETED
   */
  async recordTestScore(user: UserContext, applicationId: string, dto: RecordTestScoreDto): Promise<AdmissionApplicationDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
    });
    if (!app || app.schoolId !== user.schoolId) {
      throw new NotFoundException(`Application with ID ${applicationId} not found`);
    }

    const totalScore = dto.testMarksUrdu + dto.testMarksEnglish + dto.testMarksMath + dto.testMarksScience;
    const percentageScore = totalScore; // 100 max marks total

    const updated = await this.prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        testMarksUrdu: dto.testMarksUrdu,
        testMarksEnglish: dto.testMarksEnglish,
        testMarksMath: dto.testMarksMath,
        testMarksScience: dto.testMarksScience,
        totalScore,
        percentageScore,
        interviewRemarks: dto.interviewRemarks || null,
        status: AdmissionStatus.TEST_COMPLETED as any,
      },
      include: { campus: { select: { name: true } } },
    });

    this.logger.log(`Test scores recorded for app ${app.applicationNumber}: Total=${totalScore}/100 (${percentageScore}%)`);

    return this.mapToDto(updated);
  }

  /**
   * Generates ranked Merit List for a specific grade and academic session
   */
  async generateMeritList(user: UserContext, dto: GenerateMeritListDto): Promise<MeritListResultDto> {
    const minPassing = dto.minimumPassingPercentage ?? 50;
    const totalSeats = dto.totalSeatsAvailable ?? 30;

    const apps = await this.prisma.admissionApplication.findMany({
      where: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        academicSessionYear: dto.academicSessionYear,
        targetGrade: dto.targetGrade,
        percentageScore: { not: null },
      },
      orderBy: [
        { percentageScore: 'desc' },
        { dateOfBirth: 'desc' }, // Younger candidate preferred in tie-break
      ],
    });

    const rankedApplicants: MeritListResultDto['rankedApplicants'] = [];
    let rank = 1;

    for (const a of apps) {
      const score = a.percentageScore || 0;
      const isQualified = score >= minPassing;
      const isOffered = isQualified && rank <= totalSeats;

      await this.prisma.admissionApplication.update({
        where: { id: a.id },
        data: {
          meritRank: rank,
          status: isOffered
            ? (AdmissionStatus.OFFERED as any)
            : isQualified
            ? (AdmissionStatus.MERIT_LISTED as any)
            : (AdmissionStatus.REJECTED as any),
        },
      });

      rankedApplicants.push({
        applicationId: a.id,
        applicationNumber: a.applicationNumber,
        studentName: a.studentName,
        fatherName: a.fatherName,
        bFormNumber: a.bFormNumber,
        quotaCategory: a.quotaCategory as unknown as QuotaCategory,
        totalScore: a.totalScore || 0,
        percentageScore: score,
        meritRank: rank,
        isOffered,
      });

      rank++;
    }

    this.logger.log(
      `Merit list generated for ${dto.targetGrade} (${dto.academicSessionYear}): Tested=${apps.length}, Offered=${
        rankedApplicants.filter((r) => r.isOffered).length
      }`
    );

    return {
      campusId: dto.campusId,
      academicSessionYear: dto.academicSessionYear,
      targetGrade: dto.targetGrade,
      totalApplicantsTested: apps.length,
      qualifiedApplicantsCount: rankedApplicants.filter((r) => r.percentageScore >= minPassing).length,
      rankedApplicants,
    };
  }

  /**
   * 1-Click Enrollment Conversion:
   * 1. Creates Student in Student Registry.
   * 2. Creates or links Family & Guardian records.
   * 3. Generates Admission Challan with Admission Fee, Security Deposit, and First Month Tuition.
   * 4. Optionally posts balanced double-entry General Ledger journal entry.
   */
  async convertEnrollment(
    user: UserContext,
    applicationId: string,
    dto: ConvertEnrollmentDto
  ): Promise<EnrollmentConversionResultDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: { campus: true },
    });
    if (!app || app.schoolId !== user.schoolId) {
      throw new NotFoundException(`Application with ID ${applicationId} not found`);
    }

    if (app.status === AdmissionStatus.ENROLLED) {
      throw new BadRequestException(`Application ${app.applicationNumber} is already enrolled.`);
    }

    const admissionFee = dto.admissionFeePaisa ?? this.DEFAULT_ADMISSION_FEE_PAISA;
    const securityDeposit = dto.securityDepositPaisa ?? this.DEFAULT_SECURITY_DEPOSIT_PAISA;
    const firstTuition = dto.firstMonthTuitionPaisa ?? this.DEFAULT_FIRST_MONTH_TUITION_PAISA;
    const totalPaisa = admissionFee + securityDeposit + firstTuition;

    const campusPrefix = app.campus.code === 'GIRLS' ? 'GC' : 'BC';
    const yearMatch = app.academicSessionYear.match(/\d{4}/);
    const year = yearMatch ? yearMatch[0] : new Date().getFullYear().toString();

    // Student Admission Number: <CODE>-<BC/GC>-YYYY-XXXX
    const settings = await this.prisma.schoolSettings.findUnique({
      where: { schoolId: user.schoolId },
    });
    const prefix = settings?.schoolCode || 'DEMO';
    const studentCount = await this.prisma.student.count({ where: { schoolId: user.schoolId } });
    const admissionNo = `${prefix}-${campusPrefix}-${year}-${String(studentCount + 1).padStart(4, '0')}`;

    // Family and Guardian linkage
    let family = await this.prisma.family.findFirst({
      where: {
        schoolId: user.schoolId,
        guardians: { some: { cnic: app.fatherCnic } },
      },
    });

    if (!family) {
      const familyCode = `FAM-${app.fatherCnic.replace(/[^0-9]/g, '').slice(-6) || String(studentCount + 1).padStart(6, '0')}`;
      family = await this.prisma.family.create({
        data: {
          schoolId: user.schoolId,
          familyCode,
          notes: `Created from Admission Application ${app.applicationNumber}`,
        },
      });

      // Create primary guardian user placeholder or link
      const guardianUser = await this.prisma.user.findFirst({
        where: { schoolId: user.schoolId, phone: app.guardianPhone },
      });
      const guardianUserId = guardianUser
        ? guardianUser.id
        : (
            await this.prisma.user.create({
              data: {
                schoolId: user.schoolId,
                phone: app.guardianPhone,
                email: app.guardianEmail || null,
              },
            })
          ).id;

      await this.prisma.guardian.create({
        data: {
          familyId: family.id,
          userId: guardianUserId,
          relation: 'FATHER',
          isPrimary: true,
          cnic: app.fatherCnic,
        },
      });
    }

    // Create Student record
    const student = await this.prisma.student.create({
      data: {
        schoolId: user.schoolId,
        familyId: family.id,
        admissionNo,
        fullName: app.studentName,
        dateOfBirth: app.dateOfBirth,
        gender: app.gender,
        bFormNo: app.bFormNumber,
        status: 'ACTIVE',
      },
    });

    // Link Student to Guardian
    const guardian = await this.prisma.guardian.findFirst({ where: { familyId: family.id } });
    if (guardian) {
      await this.prisma.studentGuardian.create({
        data: {
          studentId: student.id,
          guardianId: guardian.id,
          canPickup: true,
          canViewFees: true,
        },
      });
    }

    // Enrollment in Academic Session / Section if provided
    let activeSession = await this.prisma.academicSession.findFirst({
      where: { schoolId: user.schoolId, campusId: app.campusId, isActive: true },
    });
    if (!activeSession) {
      activeSession = await this.prisma.academicSession.create({
        data: {
          schoolId: user.schoolId,
          campusId: app.campusId,
          sessionYear: app.academicSessionYear,
          startDate: new Date(),
          endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
          isActive: true,
        },
      });
    }

    if (dto.sectionId) {
      await this.prisma.enrollment.create({
        data: {
          studentId: student.id,
          academicSessionId: activeSession.id,
          sectionId: dto.sectionId,
          rollNo: dto.rollNumber || String(studentCount + 1).padStart(2, '0'),
        },
      });
    }

    // Create 3-Part Admission Fee Challan
    const challanCount = await this.prisma.challan.count({ where: { schoolId: user.schoolId } });
    const challanNumber = `CHL-${year}-${String(challanCount + 1).padStart(5, '0')}`;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // 7-day payment window

    const challan = await this.prisma.challan.create({
      data: {
        schoolId: user.schoolId,
        campusId: app.campusId,
        studentId: student.id,
        familyId: family.id,
        challanNo: challanNumber,
        billingMonth: `${year}-01`,
        dueDate,
        totalAmountPaisa: BigInt(totalPaisa),
        status: 'ISSUED',
      },
    });

    // Add Challan Lines
    const headAdmission = await this.ensureFeeHead(user.schoolId, 'Admission Fee');
    const headSecurity = await this.ensureFeeHead(user.schoolId, 'Security Deposit (Refundable)');
    const headTuition = await this.ensureFeeHead(user.schoolId, 'First Month Tuition');

    await this.prisma.challanLine.createMany({
      data: [
        { challanId: challan.id, feeHeadId: headAdmission.id, title: 'One-Time Admission Fee', amountPaisa: BigInt(admissionFee) },
        { challanId: challan.id, feeHeadId: headSecurity.id, title: 'Refundable Security Deposit', amountPaisa: BigInt(securityDeposit) },
        { challanId: challan.id, feeHeadId: headTuition.id, title: 'First Month Advance Tuition', amountPaisa: BigInt(firstTuition) },
      ],
    });

    // Optional Balanced General Ledger Journal Posting
    let journalEntryId: string | undefined;
    if (dto.postAdmissionGl && totalPaisa > 0) {
      const cashAcc = await this.ensureAccount(user.schoolId, '1010-CASH', 'Cash in Hand (Operational Vault)', 'ASSET');
      const admissionRevAcc = await this.ensureAccount(user.schoolId, '4020-ADMISSION-REVENUE', 'Admission Fee Revenue', 'REVENUE');
      const securityDepAcc = await this.ensureAccount(user.schoolId, '2030-SECURITY-DEPOSITS-PAYABLE', 'Refundable Security Deposits Payable', 'LIABILITY');
      const tuitionRevAcc = await this.ensureAccount(user.schoolId, '4010-TUITION-REVENUE', 'Tuition Fee Revenue', 'REVENUE');

      const journal = await this.prisma.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: app.campusId,
          entryDate: new Date(),
          reference: `ADM-CHL:${challanNumber}`,
          description: `Admission fee payment for ${student.fullName} (${admissionNo})`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: cashAcc.id,
                debitPaisa: BigInt(totalPaisa),
                creditPaisa: BigInt(0),
                memo: `Admission cash collected for ${admissionNo}`,
              },
              {
                accountId: admissionRevAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(admissionFee),
                memo: `Admission fee revenue for ${admissionNo}`,
              },
              {
                accountId: securityDepAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(securityDeposit),
                memo: `Refundable security deposit liability for ${admissionNo}`,
              },
              {
                accountId: tuitionRevAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(firstTuition),
                memo: `First month tuition revenue for ${admissionNo}`,
              },
            ],
          },
        },
      });

      journalEntryId = journal.id;
      this.logger.log(`Posted balanced admission GL journal entry: Debit 1010-CASH (Rs. ${totalPaisa / 100}) == Credits (Rs. ${totalPaisa / 100})`);
    }

    // Update Application Status
    await this.prisma.admissionApplication.update({
      where: { id: app.id },
      data: {
        status: AdmissionStatus.ENROLLED as any,
        enrolledStudentId: student.id,
        enrolledAdmissionNumber: admissionNo,
        admissionChallanId: challan.id,
      },
    });

    this.logger.log(
      `Admission confirmed & student enrolled: App=${app.applicationNumber} -> Student="${student.fullName}", AdmNo=${admissionNo}, Challan=${challanNumber}`
    );

    return {
      applicationId: app.id,
      applicationNumber: app.applicationNumber,
      studentId: student.id,
      admissionNumber: admissionNo,
      studentName: student.fullName,
      targetGrade: app.targetGrade,
      challanId: challan.id,
      challanNumber,
      totalAdmissionFeePaisa: totalPaisa,
      journalEntryId,
    };
  }

  /**
   * Campus Admin confirms a suggested sibling link and grants sibling concession quota.
   * Emits an audit log record.
   */
  async confirmSiblingLink(
    user: UserContext,
    applicationId: string,
    confirmedSiblingStudentId?: string
  ): Promise<AdmissionApplicationDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: { campus: { select: { name: true } } },
    });
    if (!app) {
      throw new NotFoundException(`Admission application with ID ${applicationId} not found`);
    }

    const siblingId = confirmedSiblingStudentId || app.suggestedSiblingStudentId;
    if (!siblingId) {
      throw new BadRequestException('No sibling student ID provided or suggested for confirmation.');
    }

    const updated = await this.prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        siblingStudentId: siblingId,
        isSiblingConfirmed: true,
        siblingConfirmedByUserId: user.userId,
        siblingConfirmedAt: new Date(),
        quotaCategory: QuotaCategory.SIBLING_CONCESSION as any,
      },
      include: { campus: { select: { name: true } } },
    });

    // Audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId: user.schoolId,
        actorUserId: user.userId,
        action: 'CONFIRM_SIBLING_LINK',
        entity: 'AdmissionApplication',
        entityId: applicationId,
        beforeJson: {
          siblingStudentId: app.siblingStudentId,
          quotaCategory: app.quotaCategory,
          isSiblingConfirmed: app.isSiblingConfirmed,
        },
        afterJson: {
          siblingStudentId: siblingId,
          quotaCategory: 'SIBLING_CONCESSION',
          isSiblingConfirmed: true,
          confirmedBy: user.userId,
        },
      },
    });

    this.logger.log(`Campus admin confirmed sibling link for app ${app.applicationNumber} -> student ${siblingId}`);
    return this.mapToDto(updated);
  }

  /**
   * Campus Admin unlinks or rejects a suggested sibling link.
   * Emits an audit log record.
   */
  async unlinkSibling(
    user: UserContext,
    applicationId: string,
    reason?: string
  ): Promise<AdmissionApplicationDto> {
    const app = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: { campus: { select: { name: true } } },
    });
    if (!app) {
      throw new NotFoundException(`Admission application with ID ${applicationId} not found`);
    }

    const updated = await this.prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        siblingStudentId: null,
        suggestedSiblingStudentId: null,
        isSiblingConfirmed: false,
        siblingConfirmedByUserId: null,
        siblingConfirmedAt: null,
        quotaCategory: app.quotaCategory === ('SIBLING_CONCESSION' as any) ? ('OPEN_MERIT' as any) : app.quotaCategory,
      },
      include: { campus: { select: { name: true } } },
    });

    // Audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId: user.schoolId,
        actorUserId: user.userId,
        action: 'UNLINK_SIBLING',
        entity: 'AdmissionApplication',
        entityId: applicationId,
        beforeJson: {
          siblingStudentId: app.siblingStudentId,
          quotaCategory: app.quotaCategory,
          isSiblingConfirmed: app.isSiblingConfirmed,
        },
        afterJson: {
          siblingStudentId: null,
          isSiblingConfirmed: false,
          reason: reason || 'Admin unlinked sibling',
          unlinkedBy: user.userId,
        },
      },
    });

    this.logger.log(`Campus admin unlinked sibling for app ${app.applicationNumber} (Reason: ${reason || 'None provided'})`);
    return this.mapToDto(updated);
  }

  /**
   * DTO Mapper
   */
  private mapToDto(app: any): AdmissionApplicationDto {
    return {
      id: app.id,
      applicationNumber: app.applicationNumber,
      schoolId: app.schoolId,
      campusId: app.campusId,
      campusName: app.campus?.name,
      academicSessionYear: app.academicSessionYear,
      targetGrade: app.targetGrade,
      studentName: app.studentName,
      studentNameUrdu: app.studentNameUrdu,
      dateOfBirth: app.dateOfBirth,
      gender: app.gender,
      bFormNumber: app.bFormNumber,
      fatherName: app.fatherName,
      fatherCnic: app.fatherCnic,
      fatherOccupation: app.fatherOccupation,
      guardianPhone: app.guardianPhone,
      guardianEmail: app.guardianEmail,
      homeAddress: app.homeAddress,
      cantonmentWard: app.cantonmentWard,
      quotaCategory: app.quotaCategory as unknown as QuotaCategory,
      siblingStudentId: app.siblingStudentId,
      suggestedSiblingStudentId: app.suggestedSiblingStudentId,
      isSiblingConfirmed: app.isSiblingConfirmed,
      siblingConfirmedByUserId: app.siblingConfirmedByUserId,
      siblingConfirmedAt: app.siblingConfirmedAt,
      status: app.status as unknown as AdmissionStatus,
      testRollNumber: app.testRollNumber,
      testDate: app.testDate,
      testRoom: app.testRoom,
      testMarksUrdu: app.testMarksUrdu,
      testMarksEnglish: app.testMarksEnglish,
      testMarksMath: app.testMarksMath,
      testMarksScience: app.testMarksScience,
      totalScore: app.totalScore,
      percentageScore: app.percentageScore,
      meritRank: app.meritRank,
      interviewDate: app.interviewDate,
      interviewRemarks: app.interviewRemarks,
      offerValidUntil: app.offerValidUntil,
      enrolledStudentId: app.enrolledStudentId,
      enrolledAdmissionNumber: app.enrolledAdmissionNumber,
      admissionChallanId: app.admissionChallanId,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    };
  }
}
