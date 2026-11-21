import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { RulesService } from './rules.service';
import {
  CompilePromptRequestDto,
  SimulateRulesRequestDto,
  ApproveBatchRulesRequestDto,
} from './dto/rules.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Fee Rules & AI Exceptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('rules')
export class RulesController {
  constructor(private readonly rulesService: RulesService) {}

  @Post('compile')
  @RequirePermission(Permission.FEE_RULE_COMPILE)
  @ApiOperation({ summary: 'Compile natural language prompt into structured fee rules AST' })
  @HttpCode(HttpStatus.OK)
  compile(@Req() req: { user: UserContext }, @Body() dto: CompilePromptRequestDto) {
    return this.rulesService.compile(req.user, dto);
  }

  @Post('simulate')
  @RequirePermission(Permission.FEE_RULE_SIMULATE)
  @ApiOperation({ summary: 'Dry-run simulate fee rules against school cohort without issuing challans' })
  @HttpCode(HttpStatus.OK)
  simulate(@Req() req: { user: UserContext }, @Body() dto: SimulateRulesRequestDto) {
    return this.rulesService.simulate(req.user, dto);
  }

  @Post('batch/:id/approve')
  @RequirePermission(Permission.FEE_RULE_APPROVE)
  @ApiOperation({ summary: 'Cryptographically lock rules AST with SHA-256 seal and approve batch' })
  @HttpCode(HttpStatus.OK)
  approveBatch(
    @Req() req: { user: UserContext },
    @Param('id') batchId: string,
    @Body() dto: Partial<ApproveBatchRulesRequestDto>
  ) {
    return this.rulesService.approveBatchRules(req.user, { batchId: batchId || dto.batchId! });
  }

  @Get('batch/:id')
  @RequirePermission(Permission.FEE_RULE_SIMULATE)
  @ApiOperation({ summary: 'Fetch fee batch rules and lock verification status' })
  getBatch(@Req() req: { user: UserContext }, @Param('id') batchId: string) {
    return this.rulesService.getBatch(req.user, batchId);
  }
}
