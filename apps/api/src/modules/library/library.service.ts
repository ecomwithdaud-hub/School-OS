import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateBookTitleDto } from './dto/create-book-title.dto';
import { AddBookCopyDto } from './dto/add-book-copy.dto';
import { IssueBookLoanDto } from './dto/issue-book-loan.dto';
import { ReturnBookLoanDto } from './dto/return-book-loan.dto';
import { UserContext } from '@school-os/rbac';
import {
  BookTitleDto,
  BookCopyDto,
  BookLoanDto,
  BorrowerType,
  BookCopyStatus,
  BookLoanStatus,
  BookCategory,
} from '@school-os/shared-types';

@Injectable()
export class LibraryService {
  private readonly logger = new Logger(LibraryService.name);

  // Standard loan policy limits
  private readonly MAX_STUDENT_ACTIVE_LOANS = 2;
  private readonly MAX_STAFF_ACTIVE_LOANS = 5;
  private readonly DEFAULT_STUDENT_LOAN_DAYS = 14;
  private readonly DEFAULT_STAFF_LOAN_DAYS = 30;
  private readonly DAILY_FINE_PAISA = 1000; // Rs. 10.00 per day overdue (1000 Paisa)

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists book titles in the library catalog with real-time copy availability counts.
   */
  async listBookTitles(
    user: UserContext,
    campusId?: string,
    search?: string,
    category?: BookCategory
  ): Promise<BookTitleDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;
    if (category) where.category = category as any;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
        { classGrade: { contains: search, mode: 'insensitive' } },
      ];
    }

    const titles = await this.prisma.bookTitle.findMany({
      where,
      orderBy: { title: 'asc' },
      include: {
        campus: { select: { name: true } },
        copies: true,
      },
    });

    return titles.map((t) => {
      const totalCopies = t.copies.length;
      const availableCopies = t.copies.filter((c) => c.status === 'AVAILABLE').length;
      const issuedCopies = t.copies.filter((c) => c.status === 'ISSUED').length;

      return {
        id: t.id,
        schoolId: t.schoolId,
        campusId: t.campusId,
        campusName: t.campus.name,
        title: t.title,
        titleUrdu: t.titleUrdu || undefined,
        author: t.author,
        publisher: t.publisher || undefined,
        edition: t.edition || undefined,
        isbn: t.isbn || undefined,
        category: t.category as any,
        classGrade: t.classGrade || undefined,
        ddcNumber: t.ddcNumber || undefined,
        rackShelfLocation: t.rackShelfLocation,
        totalCopiesCount: totalCopies,
        availableCopiesCount: availableCopies,
        issuedCopiesCount: issuedCopies,
        copies: t.copies.map((c) => ({
          id: c.id,
          bookTitleId: c.bookTitleId,
          accessionNo: c.accessionNo,
          barcodeString: c.barcodeString,
          status: c.status as any,
          procurementPricePaisa: Number(c.procurementPricePaisa),
          procuredAt: c.createdAt.toISOString().split('T')[0],
        })),
        createdAt: t.createdAt,
      };
    });
  }

  /**
   * Registers a new book title in catalog and optionally initializes physical accession copies.
   */
  async createBookTitle(user: UserContext, dto: CreateBookTitleDto): Promise<BookTitleDto> {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
    });

    if (!campus) {
      throw new NotFoundException(`Campus ${dto.campusId} not found`);
    }

    const title = await this.prisma.$transaction(async (tx) => {
      const createdTitle = await tx.bookTitle.create({
        data: {
          schoolId: user.schoolId,
          campusId: dto.campusId,
          title: dto.title,
          titleUrdu: dto.titleUrdu,
          author: dto.author,
          publisher: dto.publisher,
          edition: dto.edition,
          isbn: dto.isbn,
          category: dto.category as any,
          classGrade: dto.classGrade,
          ddcNumber: dto.ddcNumber,
          rackShelfLocation: dto.rackShelfLocation,
        },
      });

      // Initialize physical copies if requested
      const copiesCount = dto.initialCopiesCount || 1;
      const year = new Date().getFullYear();
      const campusPrefix = campus.code === 'BOYS' ? 'BC' : 'GC';

      for (let i = 1; i <= copiesCount; i++) {
        const randHex = Math.floor(1000 + Math.random() * 9000);
        const accessionNo = `ACC-${campusPrefix}-${year}-${randHex}`;
        await tx.bookCopy.create({
          data: {
            bookTitleId: createdTitle.id,
            accessionNo,
            barcodeString: `*${accessionNo}*`,
            status: 'AVAILABLE',
            procurementPricePaisa: BigInt(dto.pricePaisa || 0),
          },
        });
      }

      return tx.bookTitle.findUnique({
        where: { id: createdTitle.id },
        include: {
          campus: { select: { name: true } },
          copies: true,
        },
      });
    });

    this.logger.log(`Book title created: "${title!.title}" with ${title!.copies.length} copies`);

    return {
      id: title!.id,
      schoolId: title!.schoolId,
      campusId: title!.campusId,
      campusName: title!.campus.name,
      title: title!.title,
      titleUrdu: title!.titleUrdu || undefined,
      author: title!.author,
      publisher: title!.publisher || undefined,
      edition: title!.edition || undefined,
      isbn: title!.isbn || undefined,
      category: title!.category as any,
      classGrade: title!.classGrade || undefined,
      ddcNumber: title!.ddcNumber || undefined,
      rackShelfLocation: title!.rackShelfLocation,
      totalCopiesCount: title!.copies.length,
      availableCopiesCount: title!.copies.length,
      issuedCopiesCount: 0,
      copies: title!.copies.map((c) => ({
        id: c.id,
        bookTitleId: c.bookTitleId,
        accessionNo: c.accessionNo,
        barcodeString: c.barcodeString,
        status: c.status as any,
        procurementPricePaisa: Number(c.procurementPricePaisa),
        procuredAt: c.createdAt.toISOString().split('T')[0],
      })),
      createdAt: title!.createdAt,
    };
  }

  /**
   * Adds an accession copy for an existing book title.
   */
  async addBookCopy(user: UserContext, dto: AddBookCopyDto): Promise<BookCopyDto> {
    const existing = await this.prisma.bookCopy.findUnique({
      where: { accessionNo: dto.accessionNo.toUpperCase() },
    });

    if (existing) {
      throw new ConflictException(`Accession number ${dto.accessionNo} is already registered`);
    }

    const copy = await this.prisma.bookCopy.create({
      data: {
        bookTitleId: dto.bookTitleId,
        accessionNo: dto.accessionNo.toUpperCase(),
        barcodeString: `*${dto.accessionNo.toUpperCase()}*`,
        status: 'AVAILABLE',
        procurementPricePaisa: BigInt(dto.procurementPricePaisa),
      },
    });

    return {
      id: copy.id,
      bookTitleId: copy.bookTitleId,
      accessionNo: copy.accessionNo,
      barcodeString: copy.barcodeString,
      status: copy.status as any,
      procurementPricePaisa: Number(copy.procurementPricePaisa),
      procuredAt: copy.createdAt.toISOString().split('T')[0],
    };
  }

  /**
   * Issues a book copy on loan to a student or faculty member.
   * Enforces strict loan quota limits (Max 2 for students, Max 5 for staff).
   */
  async issueBookLoan(user: UserContext, dto: IssueBookLoanDto): Promise<BookLoanDto> {
    // 1. Resolve Book Copy
    const copy = await this.prisma.bookCopy.findUnique({
      where: { accessionNo: dto.accessionNo.trim().toUpperCase() },
      include: {
        bookTitle: {
          include: { campus: true },
        },
      },
    });

    if (!copy) {
      throw new NotFoundException(`Book copy with accession number "${dto.accessionNo}" not found`);
    }

    if (copy.status !== 'AVAILABLE') {
      throw new BadRequestException(
        `Book copy "${copy.accessionNo}" is currently marked as ${copy.status} and cannot be checked out.`
      );
    }

    // 2. Resolve Borrower and enforce active loan quota
    let borrowerName = '';
    let borrowerIdentifier = '';
    let borrowerContact: string | undefined = undefined;

    if (dto.borrowerType === BorrowerType.STUDENT) {
      const student = await this.prisma.student.findUnique({
        where: { id: dto.borrowerId },
        include: { family: true },
      });

      if (!student) {
        throw new NotFoundException(`Student ${dto.borrowerId} not found`);
      }

      const activeLoansCount = await this.prisma.bookLoan.count({
        where: {
          borrowerId: student.id,
          status: { in: ['ACTIVE', 'OVERDUE'] },
        },
      });

      if (activeLoansCount >= this.MAX_STUDENT_ACTIVE_LOANS) {
        throw new BadRequestException(
          `Borrower quota exceeded! Student ${student.fullName} already has ${activeLoansCount} active book loans (Maximum allowed: ${this.MAX_STUDENT_ACTIVE_LOANS}).`
        );
      }

      borrowerName = student.fullName;
      borrowerIdentifier = student.admissionNo;
    } else {
      const staff = await this.prisma.staffProfile.findUnique({
        where: { id: dto.borrowerId },
        include: { user: true },
      });

      if (!staff) {
        throw new NotFoundException(`Staff profile ${dto.borrowerId} not found`);
      }

      const activeLoansCount = await this.prisma.bookLoan.count({
        where: {
          borrowerId: staff.id,
          status: { in: ['ACTIVE', 'OVERDUE'] },
        },
      });

      if (activeLoansCount >= this.MAX_STAFF_ACTIVE_LOANS) {
        throw new BadRequestException(
          `Borrower quota exceeded! Staff member ${staff.fullName} already has ${activeLoansCount} active book loans (Maximum allowed: ${this.MAX_STAFF_ACTIVE_LOANS}).`
        );
      }

      borrowerName = staff.fullName;
      borrowerIdentifier = staff.employeeCode;
      borrowerContact = staff.user?.phone || undefined;
    }

    // 3. Compute loan dates
    const durationDays =
      dto.loanDurationDays ||
      (dto.borrowerType === BorrowerType.STUDENT
        ? this.DEFAULT_STUDENT_LOAN_DAYS
        : this.DEFAULT_STAFF_LOAN_DAYS);

    const issuedAt = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + durationDays);

    const loanNumber = `LN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const result = await this.prisma.$transaction(async (tx) => {
      // Mark copy as ISSUED
      await tx.bookCopy.update({
        where: { id: copy.id },
        data: { status: 'ISSUED' },
      });

      // Create BookLoan
      const loan = await tx.bookLoan.create({
        data: {
          schoolId: user.schoolId,
          campusId: copy.bookTitle.campusId,
          loanNumber,
          bookTitleId: copy.bookTitle.id,
          bookCopyId: copy.id,
          borrowerType: dto.borrowerType as any,
          borrowerId: dto.borrowerId,
          issuedAt,
          dueDate,
          status: 'ACTIVE',
          overdueDays: 0,
          finePaisa: BigInt(0),
        },
      });

      // Transactional outbox event
      await tx.outboxEvent.create({
        data: {
          schoolId: user.schoolId,
          eventType: 'BOOK_LOAN_ISSUED',
          payload: {
            loanNumber,
            bookTitle: copy.bookTitle.title,
            accessionNo: copy.accessionNo,
            borrowerName,
            borrowerIdentifier,
            dueDate: dueDate.toISOString().split('T')[0],
          },
          status: 'PENDING',
        },
      });

      return loan;
    });

    this.logger.log(`Book loan issued: ${loanNumber} -> ${borrowerName} (${copy.accessionNo})`);

    return {
      id: result.id,
      loanNumber,
      schoolId: user.schoolId,
      campusId: copy.bookTitle.campusId,
      campusName: copy.bookTitle.campus.name,
      bookTitleId: copy.bookTitle.id,
      bookTitle: copy.bookTitle.title,
      bookTitleUrdu: copy.bookTitle.titleUrdu || undefined,
      author: copy.bookTitle.author,
      bookCopyId: copy.id,
      accessionNo: copy.accessionNo,
      barcodeString: copy.barcodeString,
      borrowerType: dto.borrowerType,
      borrowerId: dto.borrowerId,
      borrowerName,
      borrowerIdentifier,
      borrowerContact,
      issuedAt: issuedAt.toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      status: 'ACTIVE' as any,
      overdueDays: 0,
      finePaisa: 0,
      finePKR: 'Rs. 0',
      finePaid: false,
    };
  }

  /**
   * Returns a borrowed book, calculates overdue fines (Rs. 10/day), and posts balanced GL entry if fine is collected.
   */
  async returnBookLoan(user: UserContext, dto: ReturnBookLoanDto): Promise<BookLoanDto> {
    const loan = await this.prisma.bookLoan.findUnique({
      where: { id: dto.loanId },
      include: {
        bookTitle: { include: { campus: true } },
        bookCopy: true,
      },
    });

    if (!loan) {
      throw new NotFoundException(`Book loan ${dto.loanId} not found`);
    }

    if (loan.status === 'RETURNED') {
      throw new BadRequestException(`Book loan ${loan.loanNumber} has already been returned.`);
    }

    const now = new Date();
    const dueDate = new Date(loan.dueDate);
    let overdueDays = 0;
    if (now > dueDate) {
      const diffMs = now.getTime() - dueDate.getTime();
      overdueDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    }

    const overdueFinePaisa = overdueDays * this.DAILY_FINE_PAISA;
    const lostPenaltyPaisa = dto.lostPenaltyPaisa || 0;
    const totalFinePaisa = overdueFinePaisa + lostPenaltyPaisa;

    let journalEntryId: string | undefined = undefined;

    // Post to General Ledger if fine is collected in cash
    if (totalFinePaisa > 0 && dto.finePaidCash) {
      const [fineIncomeAcc, cashAcc] = await Promise.all([
        this.prisma.chartOfAccount.upsert({
          where: {
            schoolId_accountCode: {
              schoolId: user.schoolId,
              accountCode: '4040-LIBRARY-FINES',
            },
          },
          update: {},
          create: {
            schoolId: user.schoolId,
            accountCode: '4040-LIBRARY-FINES',
            name: 'Library Overdue Fines & Lost Book Income',
            accountType: 'REVENUE',
          },
        }),
        this.prisma.chartOfAccount.findUnique({
          where: {
            schoolId_accountCode: {
              schoolId: user.schoolId,
              accountCode: '1010-CASH',
            },
          },
        }),
      ]);

      if (cashAcc) {
        const journal = await this.prisma.journalEntry.create({
          data: {
            schoolId: user.schoolId,
            campusId: loan.campusId,
            entryDate: now,
            reference: `LIB-FINE:${loan.loanNumber}`,
            description: `Library fine collected for loan ${loan.loanNumber} (${overdueDays} days overdue)`,
            isPosted: true,
            postedAt: now,
            lines: {
              create: [
                {
                  accountId: cashAcc.id,
                  debitPaisa: BigInt(totalFinePaisa),
                  creditPaisa: BigInt(0),
                  memo: `Cash fine collected for Loan ${loan.loanNumber}`,
                },
                {
                  accountId: fineIncomeAcc.id,
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(totalFinePaisa),
                  memo: `Library overdue penalty income (${overdueDays} days)`,
                },
              ],
            },
          },
        });
        journalEntryId = journal.id;
      }
    }

    const newCopyStatus = dto.returnCondition === 'LOST' ? 'LOST' : 'AVAILABLE';
    const newLoanStatus = dto.returnCondition === 'LOST' ? 'LOST' : 'RETURNED';

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.bookCopy.update({
        where: { id: loan.bookCopyId },
        data: { status: newCopyStatus },
      });

      return tx.bookLoan.update({
        where: { id: loan.id },
        data: {
          returnedAt: now,
          status: newLoanStatus,
          overdueDays,
          finePaisa: BigInt(totalFinePaisa),
          finePaid: dto.finePaidCash || false,
          journalEntryId,
          notes: dto.notes,
        },
      });
    });

    this.logger.log(`Book returned: loan=${loan.loanNumber}, overdueDays=${overdueDays}, finePaisa=${totalFinePaisa}`);

    return {
      id: updated.id,
      loanNumber: updated.loanNumber,
      schoolId: updated.schoolId,
      campusId: updated.campusId,
      campusName: loan.bookTitle.campus.name,
      bookTitleId: loan.bookTitle.id,
      bookTitle: loan.bookTitle.title,
      bookTitleUrdu: loan.bookTitle.titleUrdu || undefined,
      author: loan.bookTitle.author,
      bookCopyId: loan.bookCopy.id,
      accessionNo: loan.bookCopy.accessionNo,
      barcodeString: loan.bookCopy.barcodeString,
      borrowerType: updated.borrowerType as any,
      borrowerId: updated.borrowerId,
      borrowerName: 'Verified Borrower',
      borrowerIdentifier: updated.borrowerId,
      issuedAt: updated.issuedAt.toISOString().split('T')[0],
      dueDate: updated.dueDate.toISOString().split('T')[0],
      returnedAt: updated.returnedAt?.toISOString().split('T')[0],
      status: updated.status as any,
      overdueDays,
      finePaisa: totalFinePaisa,
      finePKR: `Rs. ${(totalFinePaisa / 100).toLocaleString('en-PK')}`,
      finePaid: updated.finePaid,
      journalEntryId: updated.journalEntryId || undefined,
      notes: updated.notes || undefined,
    };
  }

  /**
   * Lists active, overdue, and recent book loans with real-time fine calculation.
   */
  async listLoans(
    user: UserContext,
    campusId?: string,
    borrowerId?: string,
    overdueOnly?: boolean
  ): Promise<BookLoanDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;
    if (borrowerId) where.borrowerId = borrowerId;
    if (overdueOnly) where.status = 'OVERDUE';

    const loans = await this.prisma.bookLoan.findMany({
      where,
      orderBy: { issuedAt: 'desc' },
      include: {
        bookTitle: { include: { campus: true } },
        bookCopy: true,
      },
    });

    const now = new Date();

    return loans.map((l) => {
      let overdueDays = l.overdueDays;
      let finePaisa = Number(l.finePaisa);

      if (l.status === 'ACTIVE' && now > new Date(l.dueDate)) {
        const diffMs = now.getTime() - new Date(l.dueDate).getTime();
        overdueDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        finePaisa = overdueDays * this.DAILY_FINE_PAISA;
      }

      return {
        id: l.id,
        loanNumber: l.loanNumber,
        schoolId: l.schoolId,
        campusId: l.campusId,
        campusName: l.bookTitle.campus.name,
        bookTitleId: l.bookTitle.id,
        bookTitle: l.bookTitle.title,
        bookTitleUrdu: l.bookTitle.titleUrdu || undefined,
        author: l.bookTitle.author,
        bookCopyId: l.bookCopy.id,
        accessionNo: l.bookCopy.accessionNo,
        barcodeString: l.bookCopy.barcodeString,
        borrowerType: l.borrowerType as any,
        borrowerId: l.borrowerId,
        borrowerName: 'Verified Borrower',
        borrowerIdentifier: l.borrowerId,
        issuedAt: l.issuedAt.toISOString().split('T')[0],
        dueDate: l.dueDate.toISOString().split('T')[0],
        returnedAt: l.returnedAt?.toISOString().split('T')[0],
        status: (overdueDays > 0 && l.status === 'ACTIVE' ? 'OVERDUE' : l.status) as any,
        overdueDays,
        finePaisa,
        finePKR: `Rs. ${(finePaisa / 100).toLocaleString('en-PK')}`,
        finePaid: l.finePaid,
        journalEntryId: l.journalEntryId || undefined,
        notes: l.notes || undefined,
      };
    });
  }
}
