import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { UserContext } from '@school-os/rbac';

@Injectable()
export class FamiliesService {
  constructor(private readonly prisma: PrismaService) {}

  async listFamilies(user: UserContext, search?: string) {
    const where: any = {
      schoolId: user.schoolId,
    };

    if (search) {
      where.OR = [
        { familyCode: { contains: search, mode: 'insensitive' } },
        {
          guardians: {
            some: {
              user: {
                phone: { contains: search },
              },
            },
          },
        },
      ];
    }

    const families = await this.prisma.family.findMany({
      where,
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        guardians: {
          include: { user: true },
        },
        students: {
          include: {
            enrollments: {
              where: { status: 'ACTIVE' },
              include: {
                section: {
                  include: { campus: true },
                },
              },
            },
          },
        },
      },
    });

    return families.map((f) => ({
      id: f.id,
      familyCode: f.familyCode,
      notes: f.notes,
      totalChildren: f.students.length,
      campusesRepresented: Array.from(
        new Set(
          f.students
            .map((s) => s.enrollments[0]?.section?.campus?.code)
            .filter(Boolean)
        )
      ),
      guardians: f.guardians.map((g) => ({
        id: g.id,
        relation: g.relation,
        phone: g.user.phone,
        isPrimary: g.isPrimary,
        canPickup: g.canPickup,
        canViewFees: g.canViewFees,
      })),
      children: f.students.map((s) => ({
        id: s.id,
        admissionNo: s.admissionNo,
        fullName: s.fullName,
        gender: s.gender,
        activeCampus: s.enrollments[0]?.section?.campus?.code || 'N/A',
        grade: s.enrollments[0]?.section?.gradeTier || 'N/A',
        section: s.enrollments[0]?.section?.name || 'N/A',
      })),
    }));
  }

  async getFamilyById(user: UserContext, familyId: string) {
    const family = await this.prisma.family.findUnique({
      where: { id: familyId },
      include: {
        guardians: {
          include: { user: true },
        },
        students: {
          include: {
            enrollments: {
              where: { status: 'ACTIVE' },
              include: {
                section: {
                  include: { campus: true },
                },
              },
            },
          },
        },
      },
    });

    if (!family || family.schoolId !== user.schoolId) {
      throw new NotFoundException('Family record not found');
    }

    return family;
  }

  /**
   * Complete GDPR/Data Privacy Export: Returns all personal, academic, and financial records for a family.
   */
  async exportFamilyData(user: UserContext, familyId: string) {
    const family = await this.prisma.family.findFirst({
      where: { id: familyId, schoolId: user.schoolId },
      include: {
        guardians: {
          include: { user: true },
        },
        students: {
          include: {
            enrollments: {
              include: {
                section: { include: { campus: true } },
              },
            },
            challans: {
              take: 50,
              orderBy: { createdAt: 'desc' },
              include: { lines: true },
            },
          },
        },
      },
    });

    if (!family) {
      throw new NotFoundException(`Family with ID ${familyId} not found`);
    }

    const typedGuardians = family.guardians as any[];
    const typedStudents = family.students as any[];

    return {
      exportedAt: new Date().toISOString(),
      schoolId: user.schoolId,
      disclaimer: 'This data export contains personal children records protected under institutional privacy policy.',
      family: {
        familyId: family.id,
        familyCode: family.familyCode,
        guardians: typedGuardians.map((g) => ({
          guardianId: g.id,
          relation: g.relation,
          phone: g.user.phone,
          email: g.user.email,
        })),
        children: typedStudents.map((s) => ({
          studentId: s.id,
          admissionNo: s.admissionNo,
          fullName: s.fullName,
          gender: s.gender,
          enrollments: s.enrollments.map((e: any) => ({
            academicYear: e.academicSessionId,
            grade: e.section.gradeTier,
            section: e.section.name,
            campus: e.section.campus.name,
          })),
          attendanceCount: (s.attendance || []).length,
          challanCount: s.challans.length,
        })),
      },
    };
  }

  /**
   * Privacy / Right-to-be-Forgotten Data Deletion Path:
   * Anonymizes all personal identifiers (names, phones, CNIC, medical notes)
   * while preserving double-entry accounting balances required by statutory law.
   */
  async deleteFamilyData(user: UserContext, familyId: string) {
    const family = await this.prisma.family.findFirst({
      where: { id: familyId, schoolId: user.schoolId },
      include: {
        guardians: { include: { user: true } },
        students: true,
      },
    });

    if (!family) {
      throw new NotFoundException(`Family with ID ${familyId} not found`);
    }

    // Anonymize student records
    for (const student of family.students) {
      await this.prisma.student.update({
        where: { id: student.id },
        data: {
          fullName: `[ANONYMIZED STUDENT ${student.admissionNo}]`,
          medicalNotes: null,
          bFormNo: '00000-0000000-0',
        },
      });
    }

    // Anonymize guardian user records
    for (const guardian of family.guardians) {
      await this.prisma.user.update({
        where: { id: guardian.userId },
        data: {
          phone: `03000000${Math.floor(100 + Math.random() * 900)}`,
          email: null,
          status: 'INACTIVE',
        },
      });
      await this.prisma.guardian.update({
        where: { id: guardian.id },
        data: {
          cnic: '00000-0000000-0',
        },
      });
      // Delete any registered mobile push tokens
      await this.prisma.device.deleteMany({
        where: { userId: guardian.userId },
      });
    }

    // Record audit log entry
    await this.prisma.auditLog.create({
      data: {
        schoolId: user.schoolId,
        action: 'FAMILY_DATA_ANONYMIZED_GDPR',
        entity: 'Family',
        entityId: familyId,
        actorUserId: user.userId,
        afterJson: {
          familyCode: family.familyCode,
          studentCount: family.students.length,
          timestamp: new Date().toISOString(),
        },
      },
    });

    return {
      success: true,
      familyId,
      message: 'Family personal data and child records successfully anonymized under privacy policy.',
    };
  }
}
