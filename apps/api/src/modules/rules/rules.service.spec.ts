import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RulesService } from './rules.service';
import { RulesParserService } from './rules-parser.service';
import { RulesSimulationService } from './rules-simulation.service';
import {
  FeeRuleActionType,
  RulePredicateField,
  RulePredicateOperator,
  FeeRuleItem,
} from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('Rules Module (Sprint 9 Natural Language Rules & Exceptions)', () => {
  let service: RulesService;
  let parser: RulesParserService;
  let simulation: RulesSimulationService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-admin-1',
    schoolId: 'sch-lcphs',
    roles: [
      {
        role: 'PRINCIPAL' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      feeBatch: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      student: {
        findMany: vi.fn(),
      },
    };

    parser = new RulesParserService();
    simulation = new RulesSimulationService(mockPrisma);
    service = new RulesService(mockPrisma, parser, simulation);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('RulesParserService', () => {
    it('should compile staff child concession prompt into valid AST', () => {
      const prompt = 'Staff children get 100% discount on tuition fee';
      const compiled = parser.compilePrompt(prompt);

      expect(compiled.rules.length).toBeGreaterThanOrEqual(1);
      const staffRule = compiled.rules.find((r) => r.id === 'rule-staff-child-concession');
      expect(staffRule).toBeDefined();
      expect(staffRule?.conditions[0].field).toBe(RulePredicateField.IS_STAFF_CHILD);
      expect(staffRule?.conditions[0].operator).toBe(RulePredicateOperator.EQUALS);
      expect(staffRule?.conditions[0].value).toBe(true);
      expect(staffRule?.action.feeHeadCode).toBe('TUITION');
      expect(staffRule?.action.value).toBe(100);
      expect(compiled.explanation).toContain('Priority 1');
    });

    it('should compile multi-tier sibling concession prompt', () => {
      const prompt = '2nd child 25% discount, 3rd child 50% discount on tuition fee';
      const compiled = parser.compilePrompt(prompt);

      expect(compiled.rules.length).toBe(2);
      const rule2 = compiled.rules.find((r) => r.id === 'rule-sibling-2nd-child');
      const rule3 = compiled.rules.find((r) => r.id === 'rule-sibling-3rd-subsequent-child');

      expect(rule2).toBeDefined();
      expect(rule2?.action.value).toBe(25);
      expect(rule2?.conditions[0].field).toBe(RulePredicateField.SIBLING_RANK);
      expect(rule2?.conditions[0].value).toBe(2);

      expect(rule3).toBeDefined();
      expect(rule3?.action.value).toBe(50);
      expect(rule3?.conditions[0].operator).toBe(RulePredicateOperator.GREATER_THAN_OR_EQUAL);
      expect(rule3?.conditions[0].value).toBe(3);
    });

    it('should compile early years lab fee waiver', () => {
      const prompt = 'Pre-school and Kindergarten students get 100% waiver on lab fee';
      const compiled = parser.compilePrompt(prompt);

      const labRule = compiled.rules.find((r) => r.id === 'rule-preschool-lab-waiver');
      expect(labRule).toBeDefined();
      expect(labRule?.action.type).toBe(FeeRuleActionType.WAIVE_FEE_HEAD);
      expect(labRule?.action.feeHeadCode).toBe('LAB');
    });

    it('should compile matric science merit concession', () => {
      const prompt = 'Matric science students get 15% discount on tuition fee';
      const compiled = parser.compilePrompt(prompt);

      const scienceRule = compiled.rules.find((r) => r.id === 'rule-matric-science-merit');
      expect(scienceRule).toBeDefined();
      expect(scienceRule?.action.value).toBe(15);
      expect(scienceRule?.conditions.some((c) => c.field === RulePredicateField.MATRIC_STREAM)).toBe(true);
    });

    it('should reject empty prompt', () => {
      expect(() => parser.compilePrompt('')).toThrow(BadRequestException);
    });

    it('should validate rules AST and throw on invalid percent > 100', () => {
      const invalidRule: FeeRuleItem = {
        id: 'r-invalid',
        name: 'Invalid',
        description: 'Test',
        priority: 1,
        conditions: [
          {
            field: RulePredicateField.IS_STAFF_CHILD,
            operator: RulePredicateOperator.EQUALS,
            value: true,
          },
        ],
        action: {
          type: FeeRuleActionType.DISCOUNT_PERCENT,
          feeHeadCode: 'TUITION',
          value: 150, // Invalid!
        },
      };

      expect(() => parser.validateRules([invalidRule])).toThrow(BadRequestException);
    });
  });

  describe('RulesSimulationService', () => {
    it('should evaluate student cohort and compute integer Paisa revenue and concessions', async () => {
      const mockStudents = [
        {
          id: 's-1',
          admissionNo: 'LCPHS-2026-001',
          fullName: 'Ali Raza',
          familyId: 'fam-1',
          dateOfBirth: new Date('2012-01-01'),
          gender: 'MALE',
          family: {
            guardians: [
              {
                user: {
                  roles: [{ role: 'TEACHER' }], // Staff child!
                },
              },
            ],
            students: [
              { id: 's-1', dateOfBirth: new Date('2012-01-01') },
              { id: 's-2', dateOfBirth: new Date('2014-05-10') },
            ],
          },
          enrollments: [
            {
              status: 'ACTIVE',
              section: {
                gradeTier: 'G9',
                stream: 'SCIENCE',
                campus: { code: 'BOYS', name: 'Boys Campus' },
              },
            },
          ],
        },
        {
          id: 's-2',
          admissionNo: 'LCPHS-2026-002',
          fullName: 'Usman Raza',
          familyId: 'fam-1',
          dateOfBirth: new Date('2014-05-10'), // 2nd child!
          gender: 'MALE',
          family: {
            guardians: [],
            students: [
              { id: 's-1', dateOfBirth: new Date('2012-01-01') },
              { id: 's-2', dateOfBirth: new Date('2014-05-10') },
            ],
          },
          enrollments: [
            {
              status: 'ACTIVE',
              section: {
                gradeTier: 'G6',
                stream: null,
                campus: { code: 'BOYS', name: 'Boys Campus' },
              },
            },
          ],
        },
      ];

      mockPrisma.student.findMany.mockResolvedValue(mockStudents);

      const rules: FeeRuleItem[] = [
        {
          id: 'rule-staff',
          name: 'Staff Child Waiver',
          description: 'Staff get 100% tuition concession',
          priority: 1,
          conditions: [
            {
              field: RulePredicateField.IS_STAFF_CHILD,
              operator: RulePredicateOperator.EQUALS,
              value: true,
            },
          ],
          action: {
            type: FeeRuleActionType.WAIVE_FEE_HEAD,
            feeHeadCode: 'TUITION',
            value: 100,
          },
        },
        {
          id: 'rule-sibling-2',
          name: '2nd Sibling 25% Concession',
          description: '2nd child 25% discount',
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
            value: 25,
          },
        },
      ];

      const simResult = await simulation.simulate('sch-lcphs', rules);

      expect(simResult.totalStudentsEvaluated).toBe(2);
      expect(simResult.studentsAffected).toBe(2);

      // Student 1 (Staff child, G9 senior): Base Tuition Rs. 3,500 (350000 Paisa), Lab Fee Rs. 500 (50000 Paisa)
      // Concession: 100% on tuition = 350000 Paisa
      // Student 2 (2nd child, G6 senior): Base Tuition Rs. 3,500, Lab Fee Rs. 500
      // Concession: 25% on tuition = 87500 Paisa
      const totalExpectedConcession = 350000 + 87500; // 437500 Paisa
      expect(simResult.totalConcessionsPaisa).toBe(totalExpectedConcession);
      expect(simResult.totalOriginalRevenuePaisa).toBe(400000 + 400000); // 800000 Paisa
      expect(simResult.totalNetProjectedRevenuePaisa).toBe(800000 - totalExpectedConcession);
      expect(simResult.sampleStudentImpacts.length).toBe(2);
    });
  });

  describe('RulesService & Cryptographic Lock', () => {
    it('should generate identical deterministic SHA-256 hash regardless of rule ordering', () => {
      const ruleA: FeeRuleItem = {
        id: 'rule-a',
        name: 'Rule A',
        description: 'A',
        priority: 1,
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
          value: 20,
        },
      };

      const ruleB: FeeRuleItem = {
        id: 'rule-b',
        name: 'Rule B',
        description: 'B',
        priority: 2,
        conditions: [
          {
            field: RulePredicateField.IS_STAFF_CHILD,
            operator: RulePredicateOperator.EQUALS,
            value: true,
          },
        ],
        action: {
          type: FeeRuleActionType.WAIVE_FEE_HEAD,
          feeHeadCode: 'TUITION',
          value: 100,
        },
      };

      const hash1 = RulesService.computeRulesHash([ruleA, ruleB]);
      const hash2 = RulesService.computeRulesHash([ruleB, ruleA]);

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64); // SHA-256 hex string
    });

    it('should approve batch and cryptographically lock rules', async () => {
      const mockRules: FeeRuleItem[] = [
        {
          id: 'rule-staff',
          name: 'Staff Child Waiver',
          description: 'Staff 100%',
          priority: 1,
          conditions: [
            {
              field: RulePredicateField.IS_STAFF_CHILD,
              operator: RulePredicateOperator.EQUALS,
              value: true,
            },
          ],
          action: {
            type: FeeRuleActionType.WAIVE_FEE_HEAD,
            feeHeadCode: 'TUITION',
            value: 100,
          },
        },
      ];

      mockPrisma.feeBatch.findFirst.mockResolvedValue({
        id: 'batch-1',
        schoolId: 'sch-lcphs',
        status: 'DRAFT',
        parsedRulesJson: mockRules,
      });

      mockPrisma.feeBatch.update.mockResolvedValue({
        id: 'batch-1',
        status: 'APPROVED',
        rulesHash: 'mock-hash-64-chars-long-1234567890abcdef1234567890abcdef12345678',
        approvedByUserId: 'u-admin-1',
        updatedAt: new Date(),
      });

      const res = await service.approveBatchRules(mockUser, { batchId: 'batch-1' });

      expect(res.status).toBe('APPROVED');
      expect(res.rulesHash).toBeDefined();
      expect(res.approvedByUserId).toBe('u-admin-1');
      expect(mockPrisma.feeBatch.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'batch-1' },
          data: expect.objectContaining({
            status: 'APPROVED',
          }),
        })
      );
    });

    it('should reject re-approving or modifying an already locked batch', async () => {
      mockPrisma.feeBatch.findFirst.mockResolvedValue({
        id: 'batch-1',
        schoolId: 'sch-lcphs',
        status: 'APPROVED',
        rulesHash: 'already-locked-hash',
      });

      await expect(
        service.approveBatchRules(mockUser, { batchId: 'batch-1' })
      ).rejects.toThrow(BadRequestException);
    });
  });
});
