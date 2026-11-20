import { Paisa } from '@school-os/shared-types';
import { FeeRuleConfigDto } from './dto/fee-batch.dto';

export interface CalculatedStudentChallan {
  studentId: string;
  admissionNo: string;
  fullName: string;
  campusId: string;
  familyId: string;
  isSiblingDiscountApplied: boolean;
  baseTuitionPaisa: Paisa;
  discountPaisa: Paisa;
  labFeePaisa: Paisa;
  netPayablePaisa: Paisa;
  lines: Array<{
    feeHeadCode: string;
    title: string;
    amountPaisa: Paisa;
  }>;
}

export interface BatchCalculationResult {
  totalStudents: number;
  totalGrossReceivablePaisa: Paisa;
  totalDiscountsPaisa: Paisa;
  totalNetReceivablePaisa: Paisa;
  challans: CalculatedStudentChallan[];
}

/**
 * Pure Deterministic Fee Engine (Zero floating point, Integer Paisa only)
 */
export class FinanceEngine {
  /**
   * Computes student challans for a family cohort, honoring cross-campus sibling rules.
   */
  static calculateBatch(
    studentsWithFamily: Array<{
      id: string;
      admissionNo: string;
      fullName: string;
      dateOfBirth: Date;
      familyId: string;
      campusId: string;
      enrollment: {
        section: {
          gradeTier: string;
        };
      };
    }>,
    rules: FeeRuleConfigDto
  ): BatchCalculationResult {
    // Group students by familyId
    const familyMap = new Map<string, typeof studentsWithFamily>();
    for (const s of studentsWithFamily) {
      const list = familyMap.get(s.familyId) || [];
      list.push(s);
      familyMap.set(s.familyId, list);
    }

    const challans: CalculatedStudentChallan[] = [];
    let totalGrossPaisa: Paisa = 0;
    let totalDiscountsPaisa: Paisa = 0;
    let totalNetPaisa: Paisa = 0;

    for (const [, siblings] of familyMap.entries()) {
      // Sort siblings by age descending (eldest child first)
      siblings.sort((a, b) => a.dateOfBirth.getTime() - b.dateOfBirth.getTime());

      siblings.forEach((student, index) => {
        const isEldest = index === 0;
        const baseTuition = rules.tuitionFeePaisa;

        // Apply sibling discount only to 2nd, 3rd, etc. child
        let discountPaisa: Paisa = 0;
        if (!isEldest && rules.siblingDiscountPercent > 0) {
          // Integer math: (base * percent) / 100
          discountPaisa = Math.floor((baseTuition * rules.siblingDiscountPercent) / 100);
        }

        // Lab fee applies to Middle and Matric (G6 to G10)
        const isSenior = ['G6', 'G7', 'G8', 'G9', 'G10'].includes(
          student.enrollment.section.gradeTier
        );
        const labFee: Paisa = isSenior ? rules.labFeePaisa : 0;

        const netTuition: Paisa = baseTuition - discountPaisa;
        const netPayable: Paisa = netTuition + labFee;

        const lines = [
          {
            feeHeadCode: 'TUITION',
            title: `Tuition Fee ${discountPaisa > 0 ? `(${rules.siblingDiscountPercent}% Sibling Concession)` : ''}`.trim(),
            amountPaisa: netTuition,
          },
        ];

        if (labFee > 0) {
          lines.push({
            feeHeadCode: 'LAB',
            title: 'Science & Computer Lab Charges',
            amountPaisa: labFee,
          });
        }

        totalGrossPaisa += baseTuition + labFee;
        totalDiscountsPaisa += discountPaisa;
        totalNetPaisa += netPayable;

        challans.push({
          studentId: student.id,
          admissionNo: student.admissionNo,
          fullName: student.fullName,
          campusId: student.campusId,
          familyId: student.familyId,
          isSiblingDiscountApplied: discountPaisa > 0,
          baseTuitionPaisa: baseTuition,
          discountPaisa,
          labFeePaisa: labFee,
          netPayablePaisa: netPayable,
          lines,
        });
      });
    }

    return {
      totalStudents: challans.length,
      totalGrossReceivablePaisa: totalGrossPaisa,
      totalDiscountsPaisa,
      totalNetReceivablePaisa: totalNetPaisa,
      challans,
    };
  }
}
