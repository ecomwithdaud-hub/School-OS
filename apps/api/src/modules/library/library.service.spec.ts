import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { LibraryService } from './library.service';
import { UserContext } from '@school-os/rbac';
import { BookCategory, BorrowerType } from '@school-os/shared-types';

describe('LibraryService (Sprint 13 Library Management, Catalog & Circulation)', () => {
  let service: LibraryService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-librarian-1',
    schoolId: 'sch-demo',
    roles: [
      {
        role: 'LIBRARIAN' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      campus: {
        findUnique: vi.fn(),
      },
      bookTitle: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      bookCopy: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      student: {
        findUnique: vi.fn(),
      },
      staffProfile: {
        findUnique: vi.fn(),
      },
      bookLoan: {
        count: vi.fn(),
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      chartOfAccount: {
        upsert: vi.fn(),
        findUnique: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
      $transaction: vi.fn((callback) => callback(mockPrisma)),
    };

    service = new LibraryService(mockPrisma);
  });

  describe('Catalog & Title Management', () => {
    it('should list all book titles with copy counts', async () => {
      mockPrisma.bookTitle.findMany.mockResolvedValue([
        {
          id: 'bt-1',
          schoolId: 'sch-demo',
          campusId: 'cmp-boys',
          campus: { name: 'Boys Campus' },
          title: 'PCTB Biology Grade 9',
          titleUrdu: 'بیالوجی جماعت نہم',
          author: 'Punjab Curriculum & Textbook Board',
          category: 'PCTB_TEXTBOOK',
          classGrade: 'Grade 9',
          ddcNumber: '570 BIO',
          rackShelfLocation: 'Rack B2 - Shelf 3',
          createdAt: new Date(),
          copies: [
            { id: 'c-1', bookTitleId: 'bt-1', accessionNo: 'ACC-BC-2026-101', barcodeString: '*ACC-BC-2026-101*', status: 'AVAILABLE', procurementPricePaisa: BigInt(35000), createdAt: new Date() },
            { id: 'c-2', bookTitleId: 'bt-1', accessionNo: 'ACC-BC-2026-102', barcodeString: '*ACC-BC-2026-102*', status: 'ISSUED', procurementPricePaisa: BigInt(35000), createdAt: new Date() },
          ],
        },
      ]);

      const titles = await service.listBookTitles(mockUser);

      expect(titles).toHaveLength(1);
      expect(titles[0].title).toBe('PCTB Biology Grade 9');
      expect(titles[0].totalCopiesCount).toBe(2);
      expect(titles[0].availableCopiesCount).toBe(1);
      expect(titles[0].issuedCopiesCount).toBe(1);
    });

    it('should register a new book title and auto-mint accession copies', async () => {
      mockPrisma.campus.findUnique.mockResolvedValue({ id: 'cmp-boys', code: 'BOYS' });
      const createdTitle = {
        id: 'bt-new',
        schoolId: 'sch-demo',
        campusId: 'cmp-boys',
        campus: { name: 'Boys Campus' },
        title: 'Kulliyat-e-Iqbal (کلیات اقبال)',
        author: 'Allama Muhammad Iqbal',
        category: 'URDU_LITERATURE',
        rackShelfLocation: 'Rack A1 - Urdu Classics',
        createdAt: new Date(),
        copies: [
          { id: 'c-1', bookTitleId: 'bt-new', accessionNo: 'ACC-BC-2026-9011', barcodeString: '*ACC-BC-2026-9011*', status: 'AVAILABLE', procurementPricePaisa: BigInt(75000), createdAt: new Date() },
          { id: 'c-2', bookTitleId: 'bt-new', accessionNo: 'ACC-BC-2026-9012', barcodeString: '*ACC-BC-2026-9012*', status: 'AVAILABLE', procurementPricePaisa: BigInt(75000), createdAt: new Date() },
        ],
      };

      mockPrisma.bookTitle.create.mockResolvedValue(createdTitle);
      mockPrisma.bookCopy.create.mockResolvedValue({});
      mockPrisma.bookTitle.findUnique.mockResolvedValue(createdTitle);

      const result = await service.createBookTitle(mockUser, {
        campusId: 'cmp-boys',
        title: 'Kulliyat-e-Iqbal (کلیات اقبال)',
        author: 'Allama Muhammad Iqbal',
        category: BookCategory.URDU_LITERATURE,
        rackShelfLocation: 'Rack A1 - Urdu Classics',
        initialCopiesCount: 2,
        pricePaisa: 75000,
      });

      expect(result.title).toBe('Kulliyat-e-Iqbal (کلیات اقبال)');
      expect(result.totalCopiesCount).toBe(2);
      expect(mockPrisma.bookCopy.create).toHaveBeenCalledTimes(2);
    });

    it('should add an accession copy and reject duplicates', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValue({ id: 'existing-copy' });

      await expect(
        service.addBookCopy(mockUser, {
          bookTitleId: 'bt-1',
          accessionNo: 'ACC-BC-2026-0042',
          procurementPricePaisa: 40000,
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('Circulation & Loan Quota Invariants', () => {
    it('should reject loan issuance if student exceeds max loan quota of 2 books', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValue({
        id: 'c-1',
        accessionNo: 'ACC-BC-2026-0042',
        status: 'AVAILABLE',
        bookTitle: { id: 'bt-1', campusId: 'cmp-boys', campus: { name: 'Boys Campus' } },
      });

      mockPrisma.student.findUnique.mockResolvedValue({
        id: 'std-1',
        fullName: 'Muhammad Ahmad',
        admissionNo: 'DEMO-2026-001',
      });

      // Already has 2 active loans
      mockPrisma.bookLoan.count.mockResolvedValue(2);

      await expect(
        service.issueBookLoan(mockUser, {
          accessionNo: 'ACC-BC-2026-0042',
          borrowerType: BorrowerType.STUDENT,
          borrowerId: 'std-1',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject loan issuance if copy is already checked out (ISSUED)', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValue({
        id: 'c-1',
        accessionNo: 'ACC-BC-2026-0042',
        status: 'ISSUED',
        bookTitle: { id: 'bt-1', campusId: 'cmp-boys' },
      });

      await expect(
        service.issueBookLoan(mockUser, {
          accessionNo: 'ACC-BC-2026-0042',
          borrowerType: BorrowerType.STUDENT,
          borrowerId: 'std-1',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should issue book loan to student with 14-day duration and update copy status', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValue({
        id: 'c-1',
        accessionNo: 'ACC-BC-2026-0042',
        barcodeString: '*ACC-BC-2026-0042*',
        status: 'AVAILABLE',
        bookTitle: {
          id: 'bt-1',
          title: 'PCTB Physics Grade 10',
          author: 'Punjab Textbook Board',
          campusId: 'cmp-boys',
          campus: { name: 'Boys Campus' },
        },
      });

      mockPrisma.student.findUnique.mockResolvedValue({
        id: 'std-1',
        fullName: 'Demo Student 01',
        admissionNo: 'DEMO-2026-002',
      });

      mockPrisma.bookLoan.count.mockResolvedValue(0);

      mockPrisma.bookCopy.update.mockResolvedValue({});
      mockPrisma.bookLoan.create.mockResolvedValue({
        id: 'loan-1',
        loanNumber: 'LN-2026-100234',
        issuedAt: new Date(),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      });

      mockPrisma.outboxEvent.create.mockResolvedValue({});

      const loan = await service.issueBookLoan(mockUser, {
        accessionNo: 'ACC-BC-2026-0042',
        borrowerType: BorrowerType.STUDENT,
        borrowerId: 'std-1',
      });

      expect(loan.bookTitle).toBe('PCTB Physics Grade 10');
      expect(loan.borrowerName).toBe('Demo Student 01');
      expect(loan.accessionNo).toBe('ACC-BC-2026-0042');
      expect(mockPrisma.bookCopy.update).toHaveBeenCalledWith({
        where: { id: 'c-1' },
        data: { status: 'ISSUED' },
      });
      expect(mockPrisma.outboxEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: 'BOOK_LOAN_ISSUED',
          }),
        })
      );
    });
  });

  describe('Return & Overdue Fine Double-Entry Ledger', () => {
    it('should return book with zero fine if returned on or before due date', async () => {
      const futureDue = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      mockPrisma.bookLoan.findUnique.mockResolvedValue({
        id: 'loan-1',
        loanNumber: 'LN-2026-1001',
        bookCopyId: 'c-1',
        dueDate: futureDue,
        status: 'ACTIVE',
        campusId: 'cmp-boys',
        bookTitle: { id: 'bt-1', title: 'English Grammar', author: 'Wren & Martin', campus: { name: 'Boys Campus' } },
        bookCopy: { id: 'c-1', accessionNo: 'ACC-BC-2026-0010', barcodeString: '*ACC-BC-2026-0010*' },
      });

      mockPrisma.bookCopy.update.mockResolvedValue({});
      mockPrisma.bookLoan.update.mockResolvedValue({
        id: 'loan-1',
        loanNumber: 'LN-2026-1001',
        schoolId: 'sch-demo',
        campusId: 'cmp-boys',
        borrowerType: 'STUDENT',
        borrowerId: 'std-1',
        issuedAt: new Date('2026-11-01'),
        dueDate: futureDue,
        returnedAt: new Date(),
        status: 'RETURNED',
        finePaid: false,
      });

      const result = await service.returnBookLoan(mockUser, {
        loanId: 'loan-1',
        returnCondition: 'GOOD',
      });

      expect(result.status).toBe('RETURNED');
      expect(result.overdueDays).toBe(0);
      expect(result.finePaisa).toBe(0);
      expect(mockPrisma.journalEntry.create).not.toHaveBeenCalled();
    });

    it('should calculate overdue fines at Rs. 10/day and post balanced double-entry GL entry', async () => {
      // 5 days overdue (with small buffer so execution time doesn't push ceil into day 6)
      const pastDue = new Date(Date.now() - (5 * 24 * 60 * 60 * 1000 - 10000));
      mockPrisma.bookLoan.findUnique.mockResolvedValue({
        id: 'loan-overdue',
        loanNumber: 'LN-2026-9081',
        bookCopyId: 'c-1',
        dueDate: pastDue,
        status: 'ACTIVE',
        campusId: 'cmp-boys',
        bookTitle: { id: 'bt-1', title: 'Calculus Early Transcendentals', author: 'Howard Anton', campus: { name: 'Boys Campus' } },
        bookCopy: { id: 'c-1', accessionNo: 'ACC-BC-2026-0099', barcodeString: '*ACC-BC-2026-0099*' },
      });

      mockPrisma.chartOfAccount.upsert.mockResolvedValue({
        id: 'acc-fine-rev',
        accountCode: '4040-LIBRARY-FINES',
      });

      mockPrisma.chartOfAccount.findUnique.mockResolvedValue({
        id: 'acc-cash',
        accountCode: '1010-CASH',
      });

      mockPrisma.journalEntry.create.mockResolvedValue({
        id: 'je-fine-loan-9081',
      });

      mockPrisma.bookCopy.update.mockResolvedValue({});
      mockPrisma.bookLoan.update.mockResolvedValue({
        id: 'loan-overdue',
        loanNumber: 'LN-2026-9081',
        schoolId: 'sch-demo',
        campusId: 'cmp-boys',
        borrowerType: 'STUDENT',
        borrowerId: 'std-1',
        issuedAt: new Date('2026-10-15'),
        dueDate: pastDue,
        returnedAt: new Date(),
        status: 'RETURNED',
        finePaid: true,
        journalEntryId: 'je-fine-loan-9081',
      });

      const result = await service.returnBookLoan(mockUser, {
        loanId: 'loan-overdue',
        returnCondition: 'GOOD',
        finePaidCash: true,
      });

      expect(result.overdueDays).toBe(5);
      expect(result.finePaisa).toBe(5000); // 5 days * 1000 Paisa = 5000 Paisa (Rs. 50)
      expect(result.finePKR).toBe('Rs. 50');

      // Verify balanced double-entry ledger invariant:
      expect(mockPrisma.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reference: 'LIB-FINE:LN-2026-9081',
            lines: {
              create: [
                expect.objectContaining({
                  accountId: 'acc-cash',
                  debitPaisa: BigInt(5000),
                  creditPaisa: BigInt(0),
                }),
                expect.objectContaining({
                  accountId: 'acc-fine-rev',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(5000),
                }),
              ],
            },
          }),
        })
      );
    });
  });
});
