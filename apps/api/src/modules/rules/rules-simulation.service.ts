import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  FeeRuleItem,
  FeeRuleActionType,
  RulePredicateField,
  RulePredicateOperator,
  RuleSimulationResult,
  RuleImpactBreakdown,
  SampleStudentImpact,
} from '@school-os/shared-types';

interface StudentContext {
  id: string;
  admissionNo: string;
  fullName: string;
  familyId: string;
  dateOfBirth: Date;
  gender: string;
  siblingRank: number;
  familyChildrenCount: number;
  isStaffChild: boolean;
  gradeTier: string;
  campusCode: string;
  campusName: string;
  matricStream: string | null;
  baseTuitionPaisa: number;
  baseLabFeePaisa: number;
}

@Injectable()
export class RulesSimulationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Evaluates student cohort against compiled rules without mutating database or issuing challans.
   */
  async simulate(
    schoolId: string,
    rules: FeeRuleItem[],
    campusId?: string
  ): Promise<RuleSimulationResult> {
    const studentContexts = await this.buildStudentContexts(schoolId, campusId);

    // Rule impact tracking map: ruleId -> { ruleName, studentsCount, totalDiscountPaisa }
    const impactMap = new Map<string, RuleImpactBreakdown>();
    for (const r of rules) {
      impactMap.set(r.id, {
        ruleId: r.id,
        ruleName: r.name,
        studentsCount: 0,
        totalDiscountPaisa: 0,
      });
    }

    let totalStudentsEvaluated = studentContexts.length;
    let studentsAffected = 0;
    let totalOriginalRevenuePaisa = 0;
    let totalConcessionsPaisa = 0;

    const sampleStudentImpacts: SampleStudentImpact[] = [];

    // Sort rules by priority ascending (1 evaluated before 2)
    const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

    for (const student of studentContexts) {
      let tuitionPaisa = student.baseTuitionPaisa;
      let labFeePaisa = student.baseLabFeePaisa;
      const initialTotal = tuitionPaisa + labFeePaisa;
      totalOriginalRevenuePaisa += initialTotal;

      let studentTotalConcessionPaisa = 0;
      const appliedRules: string[] = [];

      for (const rule of sortedRules) {
        if (this.evaluateConditions(student, rule.conditions)) {
          let discountPaisa = 0;

          if (rule.action.feeHeadCode === 'TUITION') {
            discountPaisa = this.calculateDiscount(tuitionPaisa, rule.action);
            tuitionPaisa = Math.max(0, tuitionPaisa - discountPaisa);
          } else if (rule.action.feeHeadCode === 'LAB') {
            discountPaisa = this.calculateDiscount(labFeePaisa, rule.action);
            labFeePaisa = Math.max(0, labFeePaisa - discountPaisa);
          } else if (rule.action.feeHeadCode === 'ALL') {
            const combined = tuitionPaisa + labFeePaisa;
            discountPaisa = this.calculateDiscount(combined, rule.action);
            const ratio = combined > 0 ? tuitionPaisa / combined : 0;
            const tuitionDisc = Math.floor(discountPaisa * ratio);
            const labDisc = discountPaisa - tuitionDisc;
            tuitionPaisa = Math.max(0, tuitionPaisa - tuitionDisc);
            labFeePaisa = Math.max(0, labFeePaisa - labDisc);
          }

          if (discountPaisa > 0) {
            studentTotalConcessionPaisa += discountPaisa;
            appliedRules.push(rule.name);

            const impact = impactMap.get(rule.id);
            if (impact) {
              impact.studentsCount += 1;
              impact.totalDiscountPaisa += discountPaisa;
            }
          }
        }
      }

      if (studentTotalConcessionPaisa > 0) {
        studentsAffected += 1;
      }
      totalConcessionsPaisa += studentTotalConcessionPaisa;

      const finalAmountPaisa = Math.max(0, initialTotal - studentTotalConcessionPaisa);

      if (sampleStudentImpacts.length < 20) {
        sampleStudentImpacts.push({
          studentId: student.id,
          admissionNo: student.admissionNo,
          fullName: student.fullName,
          gradeTier: student.gradeTier,
          campusName: student.campusName,
          originalAmountPaisa: initialTotal,
          concessionAmountPaisa: studentTotalConcessionPaisa,
          finalAmountPaisa,
          appliedRules,
        });
      }
    }

    const totalNetProjectedRevenuePaisa = totalOriginalRevenuePaisa - totalConcessionsPaisa;

    return {
      totalStudentsEvaluated,
      studentsAffected,
      totalOriginalRevenuePaisa,
      totalConcessionsPaisa,
      totalNetProjectedRevenuePaisa,
      ruleImpactBreakdown: Array.from(impactMap.values()),
      sampleStudentImpacts,
    };
  }

  /**
   * Gathers and enriches student cohort contexts including sibling ranks and staff indicators.
   */
  public async buildStudentContexts(schoolId: string, campusId?: string): Promise<StudentContext[]> {
    const rawStudents = await this.prisma.student.findMany({
      where: {
        schoolId,
        status: 'ACTIVE',
        ...(campusId
          ? {
              enrollments: {
                some: {
                  status: 'ACTIVE',
                  section: { campusId },
                },
              },
            }
          : {}),
      },
      include: {
        family: {
          include: {
            guardians: {
              include: {
                user: {
                  include: {
                    roles: true,
                  },
                },
              },
            },
            students: {
              where: { status: 'ACTIVE' },
              select: { id: true, dateOfBirth: true },
            },
          },
        },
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
    });

    const contexts: StudentContext[] = [];

    for (const student of rawStudents) {
      if (!student.enrollments || student.enrollments.length === 0) {
        continue;
      }

      const activeEnrollment = student.enrollments[0];
      const section = activeEnrollment.section;
      const campus = section.campus;

      // Sibling rank determined chronologically by dateOfBirth within family
      const familySiblings = [...(student.family.students || [])].sort(
        (a, b) => a.dateOfBirth.getTime() - b.dateOfBirth.getTime()
      );
      const siblingIndex = familySiblings.findIndex((s) => s.id === student.id);
      const siblingRank = siblingIndex >= 0 ? siblingIndex + 1 : 1;

      // Staff child check: Check if any guardian has staff roles
      const isStaffChild = (student.family.guardians || []).some((g) =>
        (g.user?.roles || []).some(
          (r) =>
            r.role === 'TEACHER' ||
            r.role === 'SUPPORT_STAFF' ||
            r.role === 'GATE_GUARD' ||
            r.role === 'CAMPUS_ADMIN' ||
            r.role === 'PRINCIPAL' ||
            r.role === 'VICE_PRINCIPAL' ||
            r.role === 'ACCOUNTS_OFFICER'
        )
      );

      // Baseline fee numbers in Paisa (Integer only: Rs. 3,500 tuition, Rs. 500 lab fee for G6-G10)
      const baseTuitionPaisa = 350000;
      const isSenior = ['G6', 'G7', 'G8', 'G9', 'G10'].includes(section.gradeTier);
      const baseLabFeePaisa = isSenior ? 50000 : 0;

      contexts.push({
        id: student.id,
        admissionNo: student.admissionNo,
        fullName: student.fullName,
        familyId: student.familyId,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        siblingRank,
        familyChildrenCount: familySiblings.length,
        isStaffChild,
        gradeTier: section.gradeTier,
        campusCode: campus.code,
        campusName: campus.name,
        matricStream: section.stream || (isSenior ? 'SCIENCE' : null),
        baseTuitionPaisa,
        baseLabFeePaisa,
      });
    }

    return contexts;
  }

  /**
   * Pure predicate condition evaluator.
   */
  public evaluateConditions(
    student: StudentContext,
    conditions: FeeRuleItem['conditions']
  ): boolean {
    for (const cond of conditions) {
      const actual = this.extractFieldValue(student, cond.field);
      if (!this.evaluateOperator(actual, cond.operator, cond.value)) {
        return false;
      }
    }
    return true;
  }

  private extractFieldValue(student: StudentContext, field: RulePredicateField): any {
    switch (field) {
      case RulePredicateField.SIBLING_RANK:
        return student.siblingRank;
      case RulePredicateField.IS_STAFF_CHILD:
        return student.isStaffChild;
      case RulePredicateField.GRADE_TIER:
        return student.gradeTier;
      case RulePredicateField.CAMPUS_CODE:
        return student.campusCode;
      case RulePredicateField.MATRIC_STREAM:
        return student.matricStream;
      case RulePredicateField.GENDER:
        return student.gender;
      case RulePredicateField.FAMILY_CHILDREN_COUNT:
        return student.familyChildrenCount;
      default:
        return null;
    }
  }

  private evaluateOperator(
    actual: any,
    operator: RulePredicateOperator,
    expected: any
  ): boolean {
    switch (operator) {
      case RulePredicateOperator.EQUALS:
        return actual === expected;
      case RulePredicateOperator.NOT_EQUALS:
        return actual !== expected;
      case RulePredicateOperator.GREATER_THAN:
        return Number(actual) > Number(expected);
      case RulePredicateOperator.GREATER_THAN_OR_EQUAL:
        return Number(actual) >= Number(expected);
      case RulePredicateOperator.LESS_THAN:
        return Number(actual) < Number(expected);
      case RulePredicateOperator.LESS_THAN_OR_EQUAL:
        return Number(actual) <= Number(expected);
      case RulePredicateOperator.IN:
        return Array.isArray(expected) && expected.includes(actual);
      case RulePredicateOperator.NOT_IN:
        return Array.isArray(expected) && !expected.includes(actual);
      default:
        return false;
    }
  }

  private calculateDiscount(amountPaisa: number, action: FeeRuleItem['action']): number {
    if (amountPaisa <= 0) return 0;

    switch (action.type) {
      case FeeRuleActionType.WAIVE_FEE_HEAD:
        return amountPaisa;
      case FeeRuleActionType.DISCOUNT_PERCENT:
        return Math.floor((amountPaisa * Math.min(100, Math.max(0, action.value))) / 100);
      case FeeRuleActionType.DISCOUNT_FIXED_PAISA:
        return Math.min(amountPaisa, Math.max(0, action.value));
      default:
        return 0;
    }
  }
}
