import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { PreviewFeeBatchDto, MintFeeBatchDto } from './dto/fee-batch.dto';
import { SubmitPaymentReceiptDto, VerifyPaymentDto } from './dto/payment.dto';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Finance, Challans & Double-Entry Ledger')
@ApiBearerAuth()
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

  @Post('challans/:challanId/payments')
  @RequirePermission(Permission.FAMILY_VIEW)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit payment proof for verification' })
  async submitPayment(
    @CurrentUser() user: UserContext,
    @Param('challanId') challanId: string,
    @Body() dto: SubmitPaymentReceiptDto
  ) {
    return this.financeService.submitPaymentReceipt(user, challanId, dto);
  }

  @Patch('payments/:paymentId/verify')
  @RequirePermission(Permission.PAYMENT_VERIFY)
  @ApiOperation({
    summary: 'Accounts officer verify payment receipt and post balanced cash journal',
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
