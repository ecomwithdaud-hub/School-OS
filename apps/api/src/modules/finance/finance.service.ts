import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { PreviewFeeBatchDto, MintFeeBatchDto } from './dto/fee-batch.dto';
import { SubmitPaymentReceiptDto, VerifyPaymentDto, CashDeskPaymentDto } from './dto/payment.dto';
import { FinanceEngine } from './finance.engine';
import { ChallanGeneratorService } from './challan-generator.service';
import { UserContext } from '@school-os/rbac';
import {
  ChallanDocumentDto,
  CashReceiptVoucherDto,
  PaymentVerificationQueueItem,
  PaymentMethod,
} from '@school-os/shared-types';
import { ChallanState, VerificationStatus, PaymentChannel } from '@prisma/client';

@Injectable()
export class FinanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challanGenerator: ChallanGeneratorService,
  ) {}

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
   * Retrieves full 3-part bank challan document model for printing or digital presentation.
   */
  async getChallanDocument(user: UserContext, challanId: string): Promise<ChallanDocumentDto> {
    const challan = await this.prisma.challan.findUnique({
      where: { id: challanId },
      include: {
        campus: true,
        student: {
          include: {
            family: {
              include: {
                guardians: {
                  include: { user: true },
                },
              },
            },
            enrollments: {
              where: { status: 'ACTIVE' },
              include: { section: true },
            },
          },
        },
        lines: {
          include: { feeHead: true },
        },
      },
    });

    if (!challan) {
      throw new NotFoundException(`Challan with ID ${challanId} not found`);
    }

    if (challan.schoolId !== user.schoolId) {
      throw new BadRequestException('Cross-tenant challan access prohibited');
    }

    return this.challanGenerator.buildChallanDocument({ challan });
  }

  /**
   * Lists fee challans with student and family metadata.
   */
  async listChallans(
    user: UserContext,
    filters?: {
      billingMonth?: string;
      studentId?: string;
      familyId?: string;
      status?: ChallanState;
      limit?: number;
    }
  ) {
    const where: any = { schoolId: user.schoolId };
    if (filters?.billingMonth) where.billingMonth = filters.billingMonth;
    if (filters?.studentId) where.studentId = filters.studentId;
    if (filters?.familyId) where.familyId = filters.familyId;
    if (filters?.status) where.status = filters.status;

    const challans = await this.prisma.challan.findMany({
      where,
      take: filters?.limit || 50,
      orderBy: { createdAt: 'desc' },
      include: {
        campus: { select: { id: true, name: true } },
        student: {
          select: {
            id: true,
            admissionNo: true,
            fullName: true,
            family: { select: { familyCode: true } },
            enrollments: {
              where: { status: 'ACTIVE' },
              select: { section: { select: { gradeTier: true, name: true } } },
            },
          },
        },
        lines: { select: { id: true, title: true, amountPaisa: true } },
        payments: { select: { id: true, amountPaisa: true, status: true, channel: true } },
      },
    });

    return challans.map((c) => ({
      id: c.id,
      challanNo: c.challanNo,
      billingMonth: c.billingMonth,
      dueDate: c.dueDate.toISOString().split('T')[0],
      totalAmountPaisa: Number(c.totalAmountPaisa),
      status: c.status,
      campusName: c.campus.name,
      studentName: c.student.fullName,
      admissionNo: c.student.admissionNo,
      familyCode: c.student.family.familyCode,
      classGrade: c.student.enrollments[0]
        ? `Grade ${c.student.enrollments[0].section.gradeTier}-${c.student.enrollments[0].section.name}`
        : 'Active',
      paidAmountPaisa: c.payments
        .filter((p) => p.status === 'VERIFIED')
        .reduce((sum, p) => sum + Number(p.amountPaisa), 0),
    }));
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

    if (challan.schoolId !== user.schoolId) {
      throw new BadRequestException('Cross-tenant challan payment prohibited');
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

    // Create Outbox notification event
    await this.prisma.outboxEvent.create({
      data: {
        schoolId: user.schoolId,
        eventType: 'FEE_PAYMENT_SUBMITTED',
        payload: {
          paymentId: payment.id,
          challanId: challan.id,
          challanNo: challan.challanNo,
          amountPaisa: dto.amountPaisa,
          channel: dto.channel,
          referenceNo: dto.referenceNo,
        },
        status: 'PENDING',
      },
    });

    return {
      paymentId: payment.id,
      challanNo: challan.challanNo,
      amountPaisa: Number(payment.amountPaisa),
      channel: payment.channel,
      status: payment.status,
      message: 'Payment proof submitted successfully. Accounts officer will verify shortly.',
    };
  }

  /**
   * Accounts officer gets queue of pending payment verification requests with screenshot proof.
   */
  async getVerificationQueue(
    user: UserContext,
    status: VerificationStatus = 'PENDING_VERIFY'
  ): Promise<PaymentVerificationQueueItem[]> {
    const payments = await this.prisma.payment.findMany({
      where: {
        status,
        challan: { schoolId: user.schoolId },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        challan: {
          include: {
            campus: true,
            student: {
              include: {
                enrollments: {
                  where: { status: 'ACTIVE' },
                  include: { section: true },
                },
              },
            },
          },
        },
      },
    });

    return payments.map((p) => {
      const activeEnrollment = p.challan.student.enrollments?.[0];
      return {
        id: p.id,
        challanId: p.challan.id,
        challanNo: p.challan.challanNo,
        studentName: p.challan.student.fullName,
        admissionNo: p.challan.student.admissionNo,
        gradeTier: activeEnrollment ? String(activeEnrollment.section.gradeTier) : 'Primary',
        campusName: p.challan.campus.name,
        amountPaisa: Number(p.amountPaisa),
        channel: p.channel as PaymentMethod,
        referenceNo: p.referenceNo || undefined,
        proofDocumentKey: p.proofDocumentKey || undefined,
        submittedAt: p.createdAt.toISOString(),
        status: p.status as any,
        rejectionReason: p.rejectionReason || undefined,
      };
    });
  }

  /**
   * Accounts officer processes Over-The-Counter (OTC) cash fee payment at campus window.
   * Generates stamped digital receipt voucher and immediately posts balanced cash journal entry.
   */
  async processCashDeskPayment(
    user: UserContext,
    dto: CashDeskPaymentDto
  ): Promise<CashReceiptVoucherDto> {
    const challan = await this.prisma.challan.findUnique({
      where: { id: dto.challanId },
      include: {
        campus: true,
        student: {
          include: {
            family: true,
          },
        },
        payments: {
          where: { status: 'VERIFIED' },
        },
      },
    });

    if (!challan) {
      throw new NotFoundException(`Challan ${dto.challanId} not found`);
    }

    if (challan.schoolId !== user.schoolId) {
      throw new BadRequestException('Cross-tenant challan access prohibited');
    }

    if (challan.status === 'PAID') {
      throw new BadRequestException(`Challan ${challan.challanNo} is already fully paid.`);
    }

    // Resolve Chart of Accounts: 1010-CASH and 1200-RECEIVABLES
    const [cashAcc, receivablesAcc] = await Promise.all([
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1010-CASH' } },
      }),
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1200-RECEIVABLES' } },
      }),
    ]);

    if (!cashAcc || !receivablesAcc) {
      throw new BadRequestException('Standard Cash (1010) or Receivable (1200) accounts not configured');
    }

    const voucherNo = `CRV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Create verified Cash Payment
      const payment = await tx.payment.create({
        data: {
          challanId: challan.id,
          amountPaisa: BigInt(dto.amountPaisa),
          channel: 'CASH',
          referenceNo: voucherNo,
          proofDocumentKey: 'OTC_CASH_RECEIPT',
          status: 'VERIFIED',
          verifiedByUserId: user.userId,
        },
      });

      // 2. Check total verified paid amount
      const previouslyPaid = challan.payments.reduce((s, p) => s + p.amountPaisa, BigInt(0));
      const totalPaid = previouslyPaid + BigInt(dto.amountPaisa);

      const nextStatus: ChallanState =
        totalPaid >= challan.totalAmountPaisa ? 'PAID' : 'PARTIAL';

      await tx.challan.update({
        where: { id: challan.id },
        data: { status: nextStatus },
      });

      // 3. Post Balanced Double-Entry Cash Journal Entry:
      // Debit: 1010-CASH
      // Credit: 1200-RECEIVABLES
      // Invariant: sum(Debit) === sum(Credit)
      const journal = await tx.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: challan.campusId,
          entryDate: new Date(),
          reference: `CASH-REC:${voucherNo}`,
          description: `OTC Cash Collection for Challan ${challan.challanNo} (${challan.student.fullName})`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: cashAcc.id,
                debitPaisa: BigInt(dto.amountPaisa),
                creditPaisa: BigInt(0),
                memo: `Cash collected at campus desk by ${dto.collectedByStaff}`,
              },
              {
                accountId: receivablesAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(dto.amountPaisa),
                memo: `Settlement of fee receivable for ${challan.challanNo}`,
              },
            ],
          },
        },
      });

      // 4. Outbox notification
      await tx.outboxEvent.create({
        data: {
          schoolId: user.schoolId,
          eventType: 'FEE_PAYMENT_COLLECTED',
          payload: {
            voucherNo,
            challanNo: challan.challanNo,
            studentName: challan.student.fullName,
            amountPaisa: dto.amountPaisa,
            cashierName: dto.collectedByStaff,
          },
          status: 'PENDING',
        },
      });

      return {
        voucherNo,
        challanNo: challan.challanNo,
        studentAdmissionNo: challan.student.admissionNo,
        studentName: challan.student.fullName,
        familyCode: challan.student.family.familyCode,
        amountPaisa: dto.amountPaisa,
        amountInWords: this.challanGenerator.numberToWordsPKR(dto.amountPaisa),
        collectedAt: new Date().toISOString(),
        cashierName: dto.collectedByStaff,
        journalEntryId: journal.id,
        notes: dto.receiptNotes || 'Paid in physical cash at campus accounts desk',
      };
    });

    return result;
  }

  /**
   * Accounts officer verifies proof and posts balanced double-entry cash receipt journal.
   */
  async verifyPayment(user: UserContext, paymentId: string, dto: VerifyPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        challan: {
          include: { payments: true, campus: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    if (!dto.approve) {
      const rejected = await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'REJECTED',
          verifiedByUserId: user.userId,
          rejectionReason: dto.rejectionReason || 'Verification rejected by Accounts office',
        },
      });
      return {
        payment: rejected,
        challanStatus: payment.challan.status,
        totalPaidPaisa: '0',
        journalEntryId: undefined,
      };
    }

    // Resolve Chart of Accounts: if channel is CASH, use 1010-CASH; otherwise use 1020-BANK
    const accountCode = payment.channel === 'CASH' ? '1010-CASH' : '1020-BANK';

    const [depositAcc, receivablesAcc] = await Promise.all([
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode } },
      }),
      this.prisma.chartOfAccount.findUnique({
        where: { schoolId_accountCode: { schoolId: user.schoolId, accountCode: '1200-RECEIVABLES' } },
      }),
    ]);

    if (!depositAcc || !receivablesAcc) {
      throw new BadRequestException(`Standard accounts (${accountCode}, 1200) not configured`);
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

      // 3. Post Balanced Double-Entry Cash/Bank Receipt Journal Entry:
      // Debit: Bank Account (1020) or Cash (1010)
      // Credit: Accounts Receivable (1200)
      // Invariant: Debit == Credit!
      const journal = await tx.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: payment.challan.campusId,
          entryDate: new Date(),
          reference: `PAYMENT:${payment.id.slice(0, 8)}`,
          description: `Fee Receipt Payment for Challan ${payment.challan.challanNo}`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: depositAcc.id,
                debitPaisa: payment.amountPaisa,
                creditPaisa: BigInt(0),
                memo: `${payment.channel} deposit receipt ${payment.referenceNo || ''}`,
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
        journalEntryId: journal.id,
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
