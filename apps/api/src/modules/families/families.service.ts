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
}
