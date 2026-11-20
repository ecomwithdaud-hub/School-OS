import {
  Injectable,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { BulkImportStudentsDto } from './dto/import-student.dto';
import { UserContext } from '@school-os/rbac';
import { Role } from '@school-os/shared-types';
import { CsvStudentRow, CsvStudentRowSchema, CsvImportReport } from '@school-os/validation';
import { CampusCode, GradeTier, StudentGender, GuardianRelation } from '@prisma/client';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Evaluates user's allowed campus codes.
   */
  private getAllowedCampuses(user: UserContext): CampusCode[] {
    const isSuperOrBoth = user.roles.some(
      (r) => r.role === Role.SUPER_ADMIN || r.campusScope === 'BOTH'
    );
    if (isSuperOrBoth) {
      return [CampusCode.BOYS, CampusCode.GIRLS];
    }
    const scopes = user.roles
      .map((r) => r.campusScope)
      .filter((s): s is 'BOYS' | 'GIRLS' => s === 'BOYS' || s === 'GIRLS');
    return Array.from(new Set(scopes)) as CampusCode[];
  }

  async listStudents(
    user: UserContext,
    params: {
      campusCode?: CampusCode;
      gradeTier?: GradeTier;
      search?: string;
      page?: number;
      limit?: number;
    }
  ) {
    const allowed = this.getAllowedCampuses(user);
    if (params.campusCode && !allowed.includes(params.campusCode)) {
      throw new ForbiddenException(`You do not have access to ${params.campusCode} campus records.`);
    }

    const targetCampuses = params.campusCode ? [params.campusCode] : allowed;
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {
      schoolId: user.schoolId,
      enrollments: {
        some: {
          status: 'ACTIVE',
          section: {
            campus: {
              code: { in: targetCampuses },
            },
            ...(params.gradeTier ? { gradeTier: params.gradeTier } : {}),
          },
        },
      },
    };

    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { admissionNo: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, students] = await Promise.all([
      this.prisma.student.count({ where }),
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { admissionNo: 'asc' },
        include: {
          family: true,
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              section: {
                include: {
                  campus: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      students: students.map((s) => ({
        id: s.id,
        admissionNo: s.admissionNo,
        fullName: s.fullName,
        gender: s.gender,
        dateOfBirth: s.dateOfBirth,
        familyId: s.familyId,
        familyCode: s.family.familyCode,
        status: s.status,
        activeEnrollment: s.enrollments[0]
          ? {
              enrollmentId: s.enrollments[0].id,
              rollNo: s.enrollments[0].rollNo,
              gradeTier: s.enrollments[0].section.gradeTier,
              sectionName: s.enrollments[0].section.name,
              campusCode: s.enrollments[0].section.campus.code,
              campusName: s.enrollments[0].section.campus.name,
            }
          : null,
      })),
    };
  }

  async getStudentById(user: UserContext, studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        family: {
          include: {
            guardians: {
              include: { user: true },
            },
          },
        },
        enrollments: {
          include: {
            section: {
              include: { campus: true },
            },
            academicSession: true,
          },
        },
      },
    });

    if (!student || student.schoolId !== user.schoolId) {
      throw new NotFoundException('Student record not found');
    }

    const allowed = this.getAllowedCampuses(user);
    const activeEnrollment = student.enrollments.find((e) => e.status === 'ACTIVE');
    if (activeEnrollment && !allowed.includes(activeEnrollment.section.campus.code)) {
      throw new ForbiddenException('Access denied: Student belongs to another campus');
    }

    return student;
  }

  async createStudent(user: UserContext, dto: CreateStudentDto) {
    const allowed = this.getAllowedCampuses(user);
    if (!allowed.includes(dto.campusCode as CampusCode)) {
      throw new ForbiddenException(`You are not authorized to enroll students in ${dto.campusCode} campus.`);
    }

    // 1. Resolve Campus and Active Session
    const campus = await this.prisma.campus.findUnique({
      where: {
        schoolId_code: {
          schoolId: user.schoolId,
          code: dto.campusCode as CampusCode,
        },
      },
      include: {
        academicSessions: {
          where: { isActive: true },
        },
      },
    });

    if (!campus) {
      throw new BadRequestException(`Campus ${dto.campusCode} not found in this school`);
    }

    const activeSession = campus.academicSessions[0];
    if (!activeSession) {
      throw new BadRequestException(`No active academic session found for campus ${dto.campusCode}`);
    }

    // 2. Resolve or create Section
    let section = await this.prisma.section.findUnique({
      where: {
        campusId_gradeTier_name: {
          campusId: campus.id,
          gradeTier: dto.gradeTier as GradeTier,
          name: dto.sectionName,
        },
      },
    });

    if (!section) {
      section = await this.prisma.section.create({
        data: {
          campusId: campus.id,
          gradeTier: dto.gradeTier as GradeTier,
          name: dto.sectionName,
        },
      });
    }

    // 3. Find or Create Family via Guardian Phone (Decoupled Sibling Model)
    // If a guardian with this phone already exists, reuse their family! This links siblings cross-campus.
    let guardianUser = await this.prisma.user.findFirst({
      where: {
        schoolId: user.schoolId,
        phone: dto.guardianPhone,
      },
      include: {
        guardian: {
          include: { family: true },
        },
      },
    });

    let familyId: string;
    let guardianId: string;

    if (guardianUser && guardianUser.guardian) {
      familyId = guardianUser.guardian.familyId;
      guardianId = guardianUser.guardian.id;
    } else {
      // Create new Family
      const familyCode = `FAM-${dto.guardianPhone.slice(-6)}`;
      const family = await this.prisma.family.create({
        data: {
          schoolId: user.schoolId,
          familyCode,
          notes: `Created for guardian ${dto.guardianName}`,
        },
      });
      familyId = family.id;

      if (!guardianUser) {
        guardianUser = await this.prisma.user.create({
          data: {
            schoolId: user.schoolId,
            phone: dto.guardianPhone,
            roles: {
              create: {
                role: 'PARENT',
                campusScope: 'BOTH',
              },
            },
          },
          include: {
            guardian: {
              include: { family: true },
            },
          },
        });
      }

      const guardian = await this.prisma.guardian.create({
        data: {
          familyId,
          userId: guardianUser.id,
          relation: dto.guardianRelation as GuardianRelation,
          isPrimary: true,
          canPickup: true,
          canViewFees: true,
        },
      });
      guardianId = guardian.id;
    }

    // 4. Create Student & Enrollment atomically
    const student = await this.prisma.student.create({
      data: {
        schoolId: user.schoolId,
        familyId,
        admissionNo: dto.admissionNo,
        fullName: dto.fullName,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender as StudentGender,
        bFormNo: dto.bFormNo,
        bloodGroup: dto.bloodGroup,
        medicalNotes: dto.medicalNotes,
        enrollments: {
          create: {
            sectionId: section.id,
            academicSessionId: activeSession.id,
            rollNo: dto.rollNo,
            status: 'ACTIVE',
          },
        },
        studentGuardians: {
          create: {
            guardianId,
            canPickup: true,
            canViewFees: true,
          },
        },
      },
      include: {
        family: true,
        enrollments: {
          include: { section: true },
        },
      },
    });

    return student;
  }

  /**
   * Bulk CSV Import with Dry-Run Validation Mode
   */
  async importStudentsCsv(
    user: UserContext,
    dto: BulkImportStudentsDto
  ): Promise<CsvImportReport> {
    const rawRows: any[] = dto.rows || [];

    // If raw CSV string passed, parse simple CSV lines
    if (dto.csvData && rawRows.length === 0) {
      const lines = dto.csvData.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
      if (lines.length > 1) {
        const headers = lines[0].split(',').map((h) => h.trim());
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map((v) => v.trim());
          const rowObj: any = {};
          headers.forEach((h, index) => {
            rowObj[h] = values[index];
          });
          rawRows.push(rowObj);
        }
      }
    }

    const report: CsvImportReport = {
      totalRows: rawRows.length,
      validRowsCount: 0,
      errorRowsCount: 0,
      errors: [],
      dryRun: dto.dryRun,
      insertedCount: 0,
    };

    const validRows: CsvStudentRow[] = [];
    const seenAdmissionNos = new Set<string>();

    // 1. Row-by-row Zod schema and uniqueness validation
    for (let index = 0; index < rawRows.length; index++) {
      const rowNum = index + 1;
      const parseResult = CsvStudentRowSchema.safeParse(rawRows[index]);

      if (!parseResult.success) {
        report.errorRowsCount++;
        report.errors.push({
          rowNumber: rowNum,
          admissionNo: rawRows[index]?.admissionNo,
          errors: parseResult.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
        });
        continue;
      }

      const row = parseResult.data;

      // Duplicate in-file check
      if (seenAdmissionNos.has(row.admissionNo)) {
        report.errorRowsCount++;
        report.errors.push({
          rowNumber: rowNum,
          admissionNo: row.admissionNo,
          errors: [`Duplicate admission number ${row.admissionNo} within import file`],
        });
        continue;
      }
      seenAdmissionNos.add(row.admissionNo);

      // Check DB for existing student with same admission number in school
      const existing = await this.prisma.student.findUnique({
        where: {
          schoolId_admissionNo: {
            schoolId: user.schoolId,
            admissionNo: row.admissionNo,
          },
        },
      });

      if (existing) {
        report.errorRowsCount++;
        report.errors.push({
          rowNumber: rowNum,
          admissionNo: row.admissionNo,
          errors: [`Admission number ${row.admissionNo} already exists in database`],
        });
        continue;
      }

      validRows.push(row);
      report.validRowsCount++;
    }

    // 2. If dryRun is true, stop here and return validation summary
    if (dto.dryRun) {
      return report;
    }

    // 3. Commit valid rows if dryRun is false
    for (const validRow of validRows) {
      await this.createStudent(user, {
        admissionNo: validRow.admissionNo,
        fullName: validRow.fullName,
        dateOfBirth: validRow.dateOfBirth,
        gender: validRow.gender,
        campusCode: validRow.campusCode,
        gradeTier: validRow.gradeTier,
        sectionName: validRow.sectionName,
        rollNo: validRow.rollNo,
        guardianPhone: validRow.guardianPhone,
        guardianName: validRow.guardianName,
        guardianRelation: validRow.guardianRelation,
        bFormNo: validRow.bFormNo,
        bloodGroup: validRow.bloodGroup,
      });
      report.insertedCount++;
    }

    return report;
  }
}
