export enum FeeRuleActionType {
  DISCOUNT_PERCENT = 'DISCOUNT_PERCENT',
  DISCOUNT_FIXED_PAISA = 'DISCOUNT_FIXED_PAISA',
  WAIVE_FEE_HEAD = 'WAIVE_FEE_HEAD',
  SURCHARGE_FIXED_PAISA = 'SURCHARGE_FIXED_PAISA',
  SURCHARGE_PERCENT = 'SURCHARGE_PERCENT',
}

export enum RulePredicateField {
  SIBLING_RANK = 'sibling_rank',
  IS_STAFF_CHILD = 'is_staff_child',
  GRADE_TIER = 'grade_tier',
  CAMPUS_CODE = 'campus_code',
  MATRIC_STREAM = 'matric_stream',
  GENDER = 'gender',
  FAMILY_CHILDREN_COUNT = 'family_children_count',
}

export enum RulePredicateOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  GREATER_THAN_OR_EQUAL = 'GREATER_THAN_OR_EQUAL',
  LESS_THAN = 'LESS_THAN',
  LESS_THAN_OR_EQUAL = 'LESS_THAN_OR_EQUAL',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
}

export interface RuleCondition {
  field: RulePredicateField;
  operator: RulePredicateOperator;
  value: string | number | boolean | string[] | number[];
}

export interface FeeRuleAction {
  type: FeeRuleActionType;
  feeHeadCode: string; // e.g. 'TUITION', 'LAB', 'EXAM', 'ALL'
  value: number; // e.g. 50 for 50%, or 50000 for Rs. 500
}

export interface FeeRuleItem {
  id: string;
  name: string;
  description: string;
  priority: number;
  conditions: RuleCondition[];
  action: FeeRuleAction;
}

export interface CompiledRuleSet {
  batchId?: string;
  promptText: string;
  explanation: string;
  rules: FeeRuleItem[];
  rulesHash?: string;
  compiledAt: string;
}

export interface RuleImpactBreakdown {
  ruleId: string;
  ruleName: string;
  studentsCount: number;
  totalDiscountPaisa: number;
}

export interface SampleStudentImpact {
  studentId: string;
  admissionNo: string;
  fullName: string;
  gradeTier: string;
  campusName: string;
  originalAmountPaisa: number;
  concessionAmountPaisa: number;
  finalAmountPaisa: number;
  appliedRules: string[];
}

export interface RuleSimulationResult {
  totalStudentsEvaluated: number;
  studentsAffected: number;
  totalOriginalRevenuePaisa: number;
  totalConcessionsPaisa: number;
  totalNetProjectedRevenuePaisa: number;
  ruleImpactBreakdown: RuleImpactBreakdown[];
  sampleStudentImpacts: SampleStudentImpact[];
}

export interface CompilePromptDto {
  schoolId: string;
  promptText: string;
  batchId?: string;
}

export interface SimulateRulesDto {
  schoolId: string;
  campusId?: string;
  rules: FeeRuleItem[];
}

export interface ApproveBatchRulesDto {
  batchId: string;
}
