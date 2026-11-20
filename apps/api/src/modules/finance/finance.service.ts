import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { PreviewFeeBatchDto, MintFeeBatchDto } from './dto/fee-batch.dto';
import { SubmitPaymentReceiptDto, VerifyPaymentDto } from './dto/payment.dto';
import { FinanceEngine } from './finance.engine';
import { UserContext } from '@school-os/rbac';
import { ChallanState, VerificationStatus, PaymentChannel } from '@prisma/client';

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generates a preview of fee challans and totals before minting.
   */
  async previewFeeBatch(user: UserContext, dto: PreviewFeeBatchDto) {
    const students = await this.prisma.student.findMany({
      where: {
        schoolId: user.schoolId,
        status: 'ACTIVE',
      },
      include: {
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            section: { include: { campus: true } },
          },
        },
      },
    });

    const eligibleStudents = students
      .filter((s) => s.enrollments.length > 0)
      .map((s) => ({
        id: s.id,
        admissionNo: s.admissionNo,
        fullName: s.fullName,
        dateOfBirth: s.dateOfBirth,
        familyId: s.familyId,
        campusId: s.enrollments[0].section.campusId,
        enrollment: {
          section: {
            gradeTier: s.enrollments[0].section.gradeTier,
          },
        },
      }));

    const result = FinanceEngine.calculateBatch(eligibleStudents, dto.rules);

    return {
      billingMonth: dto.billingMonth,
      dueDate: dto.dueDate,
      idempotencyKey: dto.idempotencyKey,
      totalStudents: result.totalStudents,
      totalGrossReceivablePaisa: result.totalGrossReceivablePaisa,
      totalDiscountsPaisa: result.totalDiscountsPaisa,
      totalNetReceivablePaisa: result.totalNetReceivablePaisa,
      sampleChallans: result.challans.slice(0, 5),
    };
  }

  /**
   * Idempotently mints fee challans and posts balanced double-entry accrual journal.
   */
  async mintFeeBatch(user: UserContext, dto: MintFeeBatchDto) {
    // 1. Check idempotency: If this key already minted, return existing batch!
    const existingBatch = await this.prisma.feeBatch.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: {
        challans: true,
      },
    });

    if (existingBatch && existingBatch.status === 'MINTED') {
      return {
        batchId: existingBatch.id,
        status: existingBatch.status,
        alreadyMinted: true,
        message: 'Batch was already minted previously (idempotent duplicate safely handled).',
        totalChallans: existingBatch.challans.length,
      };
    }

    // 2. Fetch Chart of Accounts for double-entry posting
    const [receivablesAcc, tuitionRevAcc, labRevAcc] = await Promise.all([
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1200-RECEIVABLES' } },
      }),
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '4010-TUITION-REV' } },
      }),
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '4020-LAB-REV' } },
      }),
    ]);

    if (!receivablesAcc || !tuitionRevAcc) {
      throw new BadRequestException('Standard chart of accounts (1200, 4010) not configured for this school.');
    }

    // 3. Compute deterministic batch lines
    const preview = await this.previewFeeBatch(user, dto);
    const feeHeadTuition = await this.prisma.feeHead.findUnique({
      where: { schoolId_code: { schoolId: user.schoolId, code: 'TUITION' } },
    });
    const feeHeadLab = await this.prisma.feeHead.findUnique({
      where: { schoolId_code: { schoolId: user.schoolId, code: 'LAB' } },
    });

    if (!feeHeadTuition) {
      throw new BadRequestException('Standard fee heads (TUITION) not configured');
    }

    // 4. Atomic Database Transaction: Mint Challans + Post Balanced Journal Entry
    const mintedResult = await this.prisma.$transaction(async (tx) => {
      // Create or update FeeBatch
      const batch = await tx.feeBatch.upsert({
        where: { idempotencyKey: dto.idempotencyKey },
        update: {
          status: 'MINTED',
          approvedByUserId: user.userId,
        },
        create: {
          schoolId: user.schoolId,
          promptText: dto.promptText,
          parsedRulesJson: dto.rules as any,
          status: 'MINTED',
          createdByUserId: user.userId,
          approvedByUserId: user.userId,
          idempotencyKey: dto.idempotencyKey,
        },
      });

      // Calculate full cohort
      const calculation = await this.previewFeeBatch(user, dto);
      const eligibleCalculation = FinanceEngine.calculateBatch(
        (await this.prisma.student.findMany({
          where: { schoolId: user.schoolId, status: 'ACTIVE' },
          include: {
            enrollments: {
              where: { status: 'ACTIVE' },
              include: { section: { include: { campus: true } } },
            },
          },
        })).map((s) => ({
          id: s.id,
          admissionNo: s.admissionNo,
          fullName: s.fullName,
          dateOfBirth: s.dateOfBirth,
          familyId: s.familyId,
          campusId: s.enrollments[0].section.campusId,
          enrollment: { section: { gradeTier: s.enrollments[0].section.gradeTier } },
        })),
        dto.rules
      );

      let totalTuitionCredited = BigInt(0);
      let totalLabCredited = BigInt(0);

      for (const item of eligibleCalculation.challans) {
        const challanNo = `CH-${dto.billingMonth}-${item.admissionNo}`;

        const challan = await tx.challan.upsert({
          where: {
            schoolId_challanNo: {
              schoolId: user.schoolId,
              challanNo,
            },
          },
          update: {
            totalAmountPaisa: BigInt(item.netPayablePaisa),
            status: 'ISSUED',
          },
          create: {
            schoolId: user.schoolId,
            campusId: item.campusId,
            familyId: item.familyId,
            studentId: item.studentId,
            batchId: batch.id,
            challanNo,
            billingMonth: dto.billingMonth,
            dueDate: new Date(dto.dueDate),
            totalAmountPaisa: BigInt(item.netPayablePaisa),
            status: 'ISSUED',
          },
        });

        // Insert Challan Lines
        for (const line of item.lines) {
          const headId = line.feeHeadCode === 'LAB' && feeHeadLab ? feeHeadLab.id : feeHeadTuition.id;
          await tx.challanLine.create({
            data: {
              challanId: challan.id,
              feeHeadId: headId,
              title: line.title,
              amountPaisa: BigInt(line.amountPaisa),
            },
          });

          if (line.feeHeadCode === 'LAB') {
            totalLabCredited += BigInt(line.amountPaisa);
          } else {
            totalTuitionCredited += BigInt(line.amountPaisa);
          }
        }
      }

      // 5. Post Balanced Double-Entry Accrual Journal Entry
      const totalDebited = totalTuitionCredited + totalLabCredited;

      const journal = await tx.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          entryDate: new Date(),
          reference: `BATCH:${dto.idempotencyKey}`,
          description: `Fee Accrual Billing for ${dto.billingMonth}`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: receivablesAcc.id,
                debitPaisa: totalDebited,
                creditPaisa: BigInt(0),
                memo: `Accounts Receivable Accrual ${dto.billingMonth}`,
              },
              {
                accountId: tuitionRevAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: totalTuitionCredited,
                memo: `Tuition Revenue Earned ${dto.billingMonth}`,
              },
              ...(totalLabCredited > 0 && labRevAcc
                ? [
                    {
                      accountId: labRevAcc.id,
                      debitPaisa: BigInt(0),
                      creditPaisa: totalLabCredited,
                      memo: `Lab Revenue Earned ${dto.billingMonth}`,
                    },
                  ]
                : []),
            ],
          },
        },
        include: { lines: true },
      });

      return {
        batchId: batch.id,
        totalMinted: eligibleCalculation.challans.length,
        totalReceivablePaisa: totalDebited.toString(),
        journalEntryId: journal.id,
      };
    });

    return {
      success: true,
      alreadyMinted: false,
      ...mintedResult,
    };
  }

  /**
   * Parent uploads bank transfer receipt or mobile wallet proof.
   */
  async submitPaymentReceipt(user: UserContext, challanId: string, dto: SubmitPaymentReceiptDto) {
    const challan = await this.prisma.challan.findUnique({
      where: { id: challanId },
    });

    if (!challan) {
      throw new NotFoundException('Challan not found');
    }

    const payment = await this.prisma.payment.create({
      data: {
        challanId,
        amountPaisa: BigInt(dto.amountPaisa),
        channel: dto.channel as PaymentChannel,
        referenceNo: dto.referenceNo,
        proofDocumentKey: dto.proofDocumentKey,
        status: 'PENDING_VERIFY',
      },
    });

    return payment;
  }

  /**
   * Accounts officer verifies proof and posts balanced double-entry cash receipt journal.
   */
  async verifyPayment(user: UserContext, paymentId: string, dto: VerifyPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        challan: {
          include: { payments: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    if (!dto.approve) {
      return this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'REJECTED',
          verifiedByUserId: user.userId,
          rejectionReason: dto.rejectionReason || 'Verification rejected by Accounts office',
        },
      });
    }

    // Resolve Chart of Accounts
    const [bankAcc, receivablesAcc] = await Promise.all([
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1020-BANK' } },
      }),
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1200-RECEIVABLES' } },
      }),
    ]);

    if (!bankAcc || !receivablesAcc) {
      throw new BadRequestException('Standard Bank/Receivable accounts not configured');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Mark payment verified
      const verifiedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: 'VERIFIED',
          verifiedByUserId: user.userId,
        },
      });

      // 2. Compute total verified payments on challan to update state
      const verifiedPayments = await tx.payment.findMany({
        where: { challanId: payment.challanId, status: 'VERIFIED' },
      });
      const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amountPaisa, BigInt(0));

      let nextState: ChallanState = 'PARTIAL';
      if (totalPaid >= payment.challan.totalAmountPaisa) {
        nextState = 'PAID';
      }

      await tx.challan.update({
        where: { id: payment.challanId },
        data: { status: nextState },
      });

      // 3. Post Balanced Double-Entry Cash Receipt Journal Entry:
      // Debit: Bank Account (1020)
      // Credit: Accounts Receivable (1200)
      // Debit == Credit Invariant!
      await tx.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          entryDate: new Date(),
          reference: `PAYMENT:${payment.id.slice(0, 8)}`,
          description: `Fee Receipt Payment for Challan ${payment.challan.challanNo}`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: bankAcc.id,
                debitPaisa: payment.amountPaisa,
                creditPaisa: BigInt(0),
                memo: `Bank deposit receipt ${payment.referenceNo || ''}`,
              },
              {
                accountId: receivablesAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: payment.amountPaisa,
                memo: `Settlement of fee receivable for ${payment.challan.challanNo}`,
              },
            ],
          },
        },
      });

      return {
        payment: verifiedPayment,
        challanStatus: nextState,
        totalPaidPaisa: totalPaid.toString(),
      };
    });
  }

  /**
   * Retrieves immutable double-entry general ledger.
   */
  async listJournalEntries(user: UserContext, limit = 50) {
    return this.prisma.journalEntry.findMany({
      where: { schoolId: user.schoolId },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        lines: {
          include: { account: true },
        },
      },
    });
  }
}
