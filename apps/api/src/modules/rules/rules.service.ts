import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { RulesParserService } from './rules-parser.service';
import { RulesSimulationService } from './rules-simulation.service';
import {
  CompilePromptRequestDto,
  SimulateRulesRequestDto,
  ApproveBatchRulesRequestDto,
} from './dto/rules.dto';
import { UserContext } from '@school-os/rbac';
import { CompiledRuleSet, FeeRuleItem, RuleSimulationResult } from '@school-os/shared-types';

@Injectable()
export class RulesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parser: RulesParserService,
    private readonly simulation: RulesSimulationService
  ) {}

  /**
   * Deterministically computes a SHA-256 hash of a normalized FeeRuleItem array.
   */
  static computeRulesHash(rules: FeeRuleItem[]): string {
    const normalized = [...rules]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((r) => ({
        id: r.id,
        name: r.name,
        priority: r.priority,
        conditions: [...r.conditions].sort((c1, c2) => c1.field.localeCompare(c2.field)),
        action: {
          type: r.action.type,
          feeHeadCode: r.action.feeHeadCode,
          value: r.action.value,
        },
      }));

    const jsonString = JSON.stringify(normalized);
    return crypto.createHash('sha256').update(jsonString).digest('hex');
  }

  /**
   * Compiles natural language prompt into an AST rule set and optionally attaches to FeeBatch.
   */
  async compile(user: UserContext, dto: CompilePromptRequestDto): Promise<CompiledRuleSet> {
    if (dto.batchId) {
      const batch = await this.prisma.feeBatch.findFirst({
        where: { id: dto.batchId, schoolId: user.schoolId },
      });
      if (!batch) {
        throw new NotFoundException(`Fee batch ${dto.batchId} not found`);
      }
      if (batch.status === 'APPROVED' || batch.status === 'MINTED') {
        throw new BadRequestException(
          'Fee batch rules are cryptographically locked and cannot be recompiled or modified'
        );
      }
    }

    const compiled = this.parser.compilePrompt(dto.promptText, dto.batchId);
    compiled.rulesHash = RulesService.computeRulesHash(compiled.rules);

    if (dto.batchId) {
      await this.prisma.feeBatch.update({
        where: { id: dto.batchId },
        data: {
          promptText: dto.promptText,
          parsedRulesJson: compiled.rules as any,
          rulesHash: compiled.rulesHash,
        },
      });
    }

    return compiled;
  }

  /**
   * Dry-run simulation against school cohort.
   */
  async simulate(user: UserContext, dto: SimulateRulesRequestDto): Promise<RuleSimulationResult> {
    if (!dto.rules || dto.rules.length === 0) {
      throw new BadRequestException('At least one fee rule must be provided for simulation');
    }
    this.parser.validateRules(dto.rules);
    return this.simulation.simulate(user.schoolId, dto.rules, dto.campusId);
  }

  /**
   * Cryptographically locks rules and approves the fee batch.
   */
  async approveBatchRules(user: UserContext, dto: ApproveBatchRulesRequestDto) {
    const batch = await this.prisma.feeBatch.findFirst({
      where: { id: dto.batchId, schoolId: user.schoolId },
    });

    if (!batch) {
      throw new NotFoundException(`Fee batch ${dto.batchId} not found`);
    }

    if (batch.status === 'APPROVED' || batch.status === 'MINTED') {
      throw new BadRequestException(
        `Fee batch is already in ${batch.status} state with lock hash ${batch.rulesHash}`
      );
    }

    const rules = (batch.parsedRulesJson as unknown as FeeRuleItem[]) || [];
    if (!Array.isArray(rules) || rules.length === 0) {
      throw new BadRequestException('Cannot approve fee batch without compiled rules AST');
    }

    this.parser.validateRules(rules);
    const rulesHash = RulesService.computeRulesHash(rules);

    const updated = await this.prisma.feeBatch.update({
      where: { id: dto.batchId },
      data: {
        status: 'APPROVED',
        rulesHash,
        approvedByUserId: user.userId,
      },
    });

    return {
      batchId: updated.id,
      status: updated.status,
      rulesHash: updated.rulesHash,
      approvedByUserId: updated.approvedByUserId,
      rulesCount: rules.length,
      approvedAt: updated.updatedAt.toISOString(),
    };
  }

  /**
   * Retrieves batch rule details.
   */
  async getBatch(user: UserContext, batchId: string) {
    const batch = await this.prisma.feeBatch.findFirst({
      where: { id: batchId, schoolId: user.schoolId },
    });

    if (!batch) {
      throw new NotFoundException(`Fee batch ${batchId} not found`);
    }

    return batch;
  }
}
