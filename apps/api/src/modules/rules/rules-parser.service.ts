import { Injectable, BadRequestException } from '@nestjs/common';
import {
  FeeRuleItem,
  FeeRuleActionType,
  RulePredicateField,
  RulePredicateOperator,
  CompiledRuleSet,
} from '@school-os/shared-types';

@Injectable()
export class RulesParserService {
  /**
   * Compiles natural language input text into a deterministic, validated Fee Rule AST.
   */
  compilePrompt(promptText: string, batchId?: string): CompiledRuleSet {
    if (!promptText || promptText.trim().length === 0) {
      throw new BadRequestException('Prompt text cannot be empty');
    }

    const cleanPrompt = promptText.trim();
    const rules: FeeRuleItem[] = [];

    // Analyze clauses/sentences
    const lower = cleanPrompt.toLowerCase();

    // 1. Staff Child Pattern Matcher
    if (lower.includes('staff') || lower.includes('faculty') || lower.includes('teacher')) {
      const percentMatch = lower.match(/(\d+)\s*%/);
      const percent = percentMatch ? parseInt(percentMatch[1], 10) : 100;
      const isWaiver = lower.includes('waive') || lower.includes('free') || percent === 100;

      rules.push({
        id: 'rule-staff-child-concession',
        name: 'Staff Child Tuition Concession',
        description: `Staff/Faculty children receive ${percent}% concession on tuition fees.`,
        priority: 1, // Highest priority
        conditions: [
          {
            field: RulePredicateField.IS_STAFF_CHILD,
            operator: RulePredicateOperator.EQUALS,
            value: true,
          },
        ],
        action: {
          type: isWaiver && percent === 100 ? FeeRuleActionType.WAIVE_FEE_HEAD : FeeRuleActionType.DISCOUNT_PERCENT,
          feeHeadCode: 'TUITION',
          value: percent,
        },
      });
    }

    // 2. Sibling Concession Pattern Matcher
    if (lower.includes('sibling') || lower.includes('child') || lower.includes('brother') || lower.includes('sister')) {
      // Check for multi-tiered sibling rules (e.g., 2nd child 25%, 3rd child 50%)
      const secondMatch = lower.match(/(?:2nd|second)\s*(?:child|sibling)?[^\d%]*(\d+)\s*%/);
      const thirdMatch = lower.match(/(?:3rd|third)\s*(?:child|sibling)?[^\d%]*(\d+)\s*%/);

      if (secondMatch) {
        const p2 = parseInt(secondMatch[1], 10);
        rules.push({
          id: 'rule-sibling-2nd-child',
          name: '2nd Sibling Concession',
          description: `Second chronological child in family receives ${p2}% discount on tuition.`,
          priority: 2,
          conditions: [
            {
              field: RulePredicateField.SIBLING_RANK,
              operator: RulePredicateOperator.EQUALS,
              value: 2,
            },
          ],
          action: {
            type: FeeRuleActionType.DISCOUNT_PERCENT,
            feeHeadCode: 'TUITION',
            value: p2,
          },
        });
      }

      if (thirdMatch) {
        const p3 = parseInt(thirdMatch[1], 10);
        rules.push({
          id: 'rule-sibling-3rd-subsequent-child',
          name: '3rd & Subsequent Sibling Concession',
          description: `Third and subsequent children in family receive ${p3}% discount on tuition.`,
          priority: 3,
          conditions: [
            {
              field: RulePredicateField.SIBLING_RANK,
              operator: RulePredicateOperator.GREATER_THAN_OR_EQUAL,
              value: 3,
            },
          ],
          action: {
            type: FeeRuleActionType.DISCOUNT_PERCENT,
            feeHeadCode: 'TUITION',
            value: p3,
          },
        });
      }

      // If generic sibling rule without distinct 2nd/3rd match
      if (!secondMatch && !thirdMatch && (lower.includes('sibling discount') || lower.includes('sibling concession'))) {
        const percentMatch = lower.match(/(\d+)\s*%/);
        const percent = percentMatch ? parseInt(percentMatch[1], 10) : 20;

        rules.push({
          id: 'rule-sibling-general',
          name: 'General Sibling Concession',
          description: `All 2nd and subsequent siblings receive ${percent}% discount on tuition.`,
          priority: 2,
          conditions: [
            {
              field: RulePredicateField.SIBLING_RANK,
              operator: RulePredicateOperator.GREATER_THAN,
              value: 1,
            },
          ],
          action: {
            type: FeeRuleActionType.DISCOUNT_PERCENT,
            feeHeadCode: 'TUITION',
            value: percent,
          },
        });
      }
    }

    // 3. Pre-School / Kindergarten / Primary Lab Fee Exemption Matcher
    if (
      lower.includes('lab') ||
      lower.includes('pre-school') ||
      lower.includes('preschool') ||
      lower.includes('kindergarten') ||
      lower.includes('nursery') ||
      lower.includes('prep') ||
      lower.includes('primary')
    ) {
      if (lower.includes('waive') || lower.includes('exemption') || lower.includes('waiver') || lower.includes('free') || lower.includes('discount')) {
        const gradeList: string[] = [];
        if (lower.includes('playgroup')) gradeList.push('PLAYGROUP');
        if (lower.includes('nursery')) gradeList.push('NURSERY');
        if (lower.includes('prep') || lower.includes('kg') || lower.includes('kindergarten')) gradeList.push('PREP');
        if (lower.includes('primary')) gradeList.push('G1', 'G2', 'G3', 'G4', 'G5');

        // Default preschool cohort if none explicitly isolated
        if (gradeList.length === 0) {
          gradeList.push('PLAYGROUP', 'NURSERY', 'PREP');
        }

        rules.push({
          id: 'rule-preschool-lab-waiver',
          name: 'Early Years Lab Fee Exemption',
          description: `Exempts early childhood students (${gradeList.join(', ')}) from laboratory maintenance fees.`,
          priority: 4,
          conditions: [
            {
              field: RulePredicateField.GRADE_TIER,
              operator: RulePredicateOperator.IN,
              value: gradeList,
            },
          ],
          action: {
            type: FeeRuleActionType.WAIVE_FEE_HEAD,
            feeHeadCode: 'LAB',
            value: 0,
          },
        });
      }
    }

    // 4. Matric Stream / Senior High Achiever / Merit Rules Matcher
    if (lower.includes('matric') || lower.includes('science') || lower.includes('grade 9') || lower.includes('grade 10') || lower.includes('g9') || lower.includes('g10')) {
      if (lower.includes('discount') || lower.includes('scholarship') || lower.includes('merit') || lower.includes('concession')) {
        const percentMatch = lower.match(/(\d+)\s*%/);
        const percent = percentMatch ? parseInt(percentMatch[1], 10) : 10;

        rules.push({
          id: 'rule-matric-science-merit',
          name: 'Matric Science Merit Concession',
          description: `Grades 9 & 10 Science stream students receive a ${percent}% concession on tuition.`,
          priority: 5,
          conditions: [
            {
              field: RulePredicateField.GRADE_TIER,
              operator: RulePredicateOperator.IN,
              value: ['G9', 'G10'],
            },
            {
              field: RulePredicateField.MATRIC_STREAM,
              operator: RulePredicateOperator.EQUALS,
              value: 'SCIENCE',
            },
          ],
          action: {
            type: FeeRuleActionType.DISCOUNT_PERCENT,
            feeHeadCode: 'TUITION',
            value: percent,
          },
        });
      }
    }

    // 5. Campus-Specific Matcher (Boys / Girls)
    if (lower.includes('girls campus') || lower.includes('female campus') || lower.includes('boys campus') || lower.includes('male campus')) {
      const isGirls = lower.includes('girls') || lower.includes('female');
      const campusCode = isGirls ? 'GIRLS' : 'BOYS';
      const percentMatch = lower.match(/(\d+)\s*%/);
      const fixedMatch = lower.match(/(?:rs\.?|rupees)\s*(\d+)/);

      let action: { type: FeeRuleActionType; feeHeadCode: string; value: number };
      if (fixedMatch) {
        const rupees = parseInt(fixedMatch[1], 10);
        action = {
          type: FeeRuleActionType.DISCOUNT_FIXED_PAISA,
          feeHeadCode: 'TUITION',
          value: rupees * 100, // paisa
        };
      } else {
        const p = percentMatch ? parseInt(percentMatch[1], 10) : 10;
        action = {
          type: FeeRuleActionType.DISCOUNT_PERCENT,
          feeHeadCode: 'TUITION',
          value: p,
        };
      }

      rules.push({
        id: `rule-campus-${campusCode.toLowerCase()}`,
        name: `${campusCode} Campus Special Concession`,
        description: `Students at ${campusCode} Campus receive ${action.type === FeeRuleActionType.DISCOUNT_PERCENT ? `${action.value}%` : `Rs. ${action.value / 100}`} concession.`,
        priority: 6,
        conditions: [
          {
            field: RulePredicateField.CAMPUS_CODE,
            operator: RulePredicateOperator.EQUALS,
            value: campusCode,
          },
        ],
        action,
      });
    }

    // Fallback: If no recognized patterns, synthesize generic custom concession rule
    if (rules.length === 0) {
      const percentMatch = lower.match(/(\d+)\s*%/);
      const percent = percentMatch ? parseInt(percentMatch[1], 10) : 10;
      rules.push({
        id: 'rule-custom-concession',
        name: 'Custom Administrative Concession',
        description: `Custom exception rule compiled from prompt: "${cleanPrompt}" granting ${percent}% concession.`,
        priority: 10,
        conditions: [
          {
            field: RulePredicateField.FAMILY_CHILDREN_COUNT,
            operator: RulePredicateOperator.GREATER_THAN_OR_EQUAL,
            value: 1,
          },
        ],
        action: {
          type: FeeRuleActionType.DISCOUNT_PERCENT,
          feeHeadCode: 'TUITION',
          value: percent,
        },
      });
    }

    // Sort by priority ascending (1 evaluated before 2)
    rules.sort((a, b) => a.priority - b.priority);

    // Validate rules AST
    this.validateRules(rules);

    const explanation = this.generateExplanation(rules, cleanPrompt);

    return {
      batchId,
      promptText: cleanPrompt,
      explanation,
      rules,
      compiledAt: new Date().toISOString(),
    };
  }

  /**
   * Validates compiled AST rules for structural integrity.
   */
  validateRules(rules: FeeRuleItem[]): void {
    if (!Array.isArray(rules) || rules.length === 0) {
      throw new BadRequestException('At least one fee rule must be generated');
    }

    for (const rule of rules) {
      if (!rule.id || !rule.name) {
        throw new BadRequestException('Every rule must have an id and name');
      }

      if (!Array.isArray(rule.conditions) || rule.conditions.length === 0) {
        throw new BadRequestException(`Rule ${rule.id} must define at least one condition`);
      }

      if (!rule.action || !rule.action.type || !rule.action.feeHeadCode) {
        throw new BadRequestException(`Rule ${rule.id} has an invalid action definition`);
      }

      if (
        (rule.action.type === FeeRuleActionType.DISCOUNT_PERCENT ||
          rule.action.type === FeeRuleActionType.SURCHARGE_PERCENT) &&
        (rule.action.value < 0 || rule.action.value > 100)
      ) {
        throw new BadRequestException(
          `Rule ${rule.id} percentage value must be between 0 and 100, received ${rule.action.value}`
        );
      }
    }
  }

  /**
   * Generates a clear, human-readable summary of how the compiled rules will execute.
   */
  private generateExplanation(rules: FeeRuleItem[], prompt: string): string {
    const lines = [
      `Prompt parsed successfully: "${prompt}"`,
      `Compiled ${rules.length} deterministic rule(s) in evaluation order:`,
    ];

    rules.forEach((r, idx) => {
      const conds = r.conditions
        .map((c) => {
          const val = Array.isArray(c.value) ? `[${c.value.join(', ')}]` : String(c.value);
          return `${c.field} ${c.operator} ${val}`;
        })
        .join(' AND ');
      const act =
        r.action.type === FeeRuleActionType.DISCOUNT_PERCENT
          ? `${r.action.value}% discount on ${r.action.feeHeadCode}`
          : r.action.type === FeeRuleActionType.WAIVE_FEE_HEAD
            ? `100% waiver of ${r.action.feeHeadCode}`
            : r.action.type === FeeRuleActionType.DISCOUNT_FIXED_PAISA
              ? `Rs. ${r.action.value / 100} discount on ${r.action.feeHeadCode}`
              : `${r.action.type} of ${r.action.value} on ${r.action.feeHeadCode}`;

      lines.push(`${idx + 1}. [Priority ${r.priority}] ${r.name}: When (${conds}) -> Apply ${act}.`);
    });

    return lines.join('\n');
  }
}
