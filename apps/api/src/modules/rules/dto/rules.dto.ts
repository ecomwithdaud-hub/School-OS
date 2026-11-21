import {
  FeeRuleItem,
  FeeRuleActionType,
  RulePredicateField,
  RulePredicateOperator,
} from '@school-os/shared-types';

export class CompilePromptRequestDto {
  promptText!: string;
  batchId?: string;
}

export class SimulateRulesRequestDto {
  campusId?: string;
  rules!: FeeRuleItem[];
}

export class ApproveBatchRulesRequestDto {
  batchId!: string;
}
