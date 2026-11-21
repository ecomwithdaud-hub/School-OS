import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { PreviewFeeBatchDto, MintFeeBatchDto } from './dto/fee-batch.dto';
import { SubmitPaymentReceiptDto, VerifyPaymentDto, CashDeskPaymentDto } from './dto/payment.dto';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { ChallanState, VerificationStatus } from '@prisma/client';

@ApiTags('Finance, Challans & Double-Entry Ledger')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Post('batches/preview')
  @RequirePermission(Permission.CHALLAN_PREVIEW)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Preview fee batch calculations and cross-campus sibling discounts' })
  async previewBatch(
    @CurrentUser() user: UserContext,
    @Body() dto: PreviewFeeBatchDto
  ) {
    return this.financeService.previewFeeBatch(user, dto);
  }

  @Post('batches/mint')
  @RequirePermission(Permission.CHALLAN_MINT)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Idempotently mint challans and post balanced double-entry accrual journal',
  })
  async mintBatch(
    @CurrentUser() user: UserContext,
    @Body() dto: MintFeeBatchDto
  ) {
    return this.financeService.mintFeeBatch(user, dto);
  }

  @Get('challans')
  @RequirePermission(Permission.FEE_STRUCTURE_VIEW)
  @ApiOperation({ summary: 'List student fee challans with payment status and campus filters' })
  @ApiQuery({ name: 'billingMonth', required: false, type: String })
  @ApiQuery({ name: 'studentId', required: false, type: String })
  @ApiQuery({ name: 'familyId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ChallanState })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async listChallans(
    @CurrentUser() user: UserContext,
    @Query('billingMonth') billingMonth?: string,
    @Query('studentId') studentId?: string,
    @Query('familyId') familyId?: string,
    @Query('status') status?: ChallanState,
    @Query('limit') limit?: string
  ) {
    return this.financeService.listChallans(user, {
      billingMonth,
      studentId,
      familyId,
      status,
      limit: limit ? parseInt(limit, 10) : 50,
    });
  }

  @Get('challans/:challanId/document')
  @RequirePermission(Permission.FAMILY_VIEW)
  @ApiOperation({
    summary: 'Get authentic 3-part bank fee challan document (Bank, School, Parent copies)',
  })
  async getChallanDocument(
    @CurrentUser() user: UserContext,
    @Param('challanId') challanId: string
  ) {
    return this.financeService.getChallanDocument(user, challanId);
  }

  @Post('challans/:challanId/payments')
  @RequirePermission(Permission.FAMILY_VIEW)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit payment proof (screenshot/bank ref) for verification' })
  async submitPayment(
    @CurrentUser() user: UserContext,
    @Param('challanId') challanId: string,
    @Body() dto: SubmitPaymentReceiptDto
  ) {
    return this.financeService.submitPaymentReceipt(user, challanId, dto);
  }

  @Get('payments/queue')
  @RequirePermission(Permission.PAYMENT_VERIFY)
  @ApiOperation({ summary: 'Accounts officer payment verification queue with attached screenshot proofs' })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING_VERIFY', 'VERIFIED', 'REJECTED'] })
  async getVerificationQueue(
    @CurrentUser() user: UserContext,
    @Query('status') status?: VerificationStatus
  ) {
    return this.financeService.getVerificationQueue(user, status);
  }

  @Post('payments/cash-desk')
  @RequirePermission(Permission.PAYMENT_VERIFY)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Process Over-The-Counter (OTC) cash collection, issue receipt voucher, and post cash ledger entry',
  })
  async processCashDeskPayment(
    @CurrentUser() user: UserContext,
    @Body() dto: CashDeskPaymentDto
  ) {
    return this.financeService.processCashDeskPayment(user, dto);
  }

  @Patch('payments/:paymentId/verify')
  @RequirePermission(Permission.PAYMENT_VERIFY)
  @ApiOperation({
    summary: 'Accounts officer verify payment receipt and post balanced cash/bank journal',
  })
  async verifyPayment(
    @CurrentUser() user: UserContext,
    @Param('paymentId') paymentId: string,
    @Body() dto: VerifyPaymentDto
  ) {
    return this.financeService.verifyPayment(user, paymentId, dto);
  }

  @Get('ledger')
  @RequirePermission(Permission.LEDGER_VIEW)
  @ApiOperation({ summary: 'View immutable double-entry general ledger with balanced debit/credit lines' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getLedger(
    @CurrentUser() user: UserContext,
    @Query('limit') limit?: string
  ) {
    return this.financeService.listJournalEntries(
      user,
      limit ? parseInt(limit, 10) : 50
    );
  }
}
