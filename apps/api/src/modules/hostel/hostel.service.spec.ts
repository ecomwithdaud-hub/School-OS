import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { HostelService } from './hostel.service';
import {
  BedStatus,
  BoardingAttendanceStatus,
  BoardingAttendanceType,
  HostelRoomType,
  OutpassStatus,
  OutpassType,
} from '@school-os/shared-types';

describe('HostelService', () => {
  let service: HostelService;
  let mockPrisma: any;

  const mockCampus = {
    id: 'campus-boys-1',
    schoolId: 'school-demo-1',
    code: 'BOYS',
    name: 'DEMO CAMPUS BOYS',
  };

  beforeEach(() => {
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn().mockResolvedValue({ schoolCode: 'DEMO' }),
      },
      campus: {
        findUnique: vi.fn().mockResolvedValue(mockCampus),
      },
      hostelRoom: {
        findFirst: vi.fn().mockResolvedValue(null),
        findUnique: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'room-1', ...data, createdAt: new Date() })),
      },
      bedAllocation: {
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'alloc-1', ...data, createdAt: new Date() }),
        ),
        update: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'alloc-1', status: data.status, checkOutDate: data.checkOutDate, monthlyHostelFeePaisa: 800000n, monthlyMessFeePaisa: 1200000n }),
        ),
      },
      boardingAttendance: {
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'att-1', ...data })),
      },
      hostelOutpass: {
        count: vi.fn().mockResolvedValue(41),
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'outpass-1', ...data })),
        findFirst: vi.fn().mockResolvedValue(null),
        update: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'outpass-1', ...data })),
      },
    };

    service = new HostelService(mockPrisma);
  });

  it('1. should create a hostel room and reject duplicate room numbers in the same hostel', async () => {
    const room = await service.createRoom({
      campusId: 'campus-boys-1',
      hostelName: 'Demo Hall Boys',
      wingName: 'East Wing - 1st Floor',
      roomNumber: 'R-101',
      roomType: HostelRoomType.DORMITORY_4BED,
      totalBeds: 4,
    });

    expect(room).toBeDefined();
    expect(room.roomNumber).toBe('R-101');
    expect(room.totalBeds).toBe(4);

    // Duplicate check
    mockPrisma.hostelRoom.findFirst.mockResolvedValueOnce({ id: 'existing-room' });

    await expect(
      service.createRoom({
        campusId: 'campus-boys-1',
        hostelName: 'Demo Hall Boys',
        wingName: 'East Wing - 1st Floor',
        roomNumber: 'R-101',
        roomType: HostelRoomType.DORMITORY_4BED,
        totalBeds: 4,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('2. should allocate bed to student and enforce room capacity constraints', async () => {
    // Room with 4 beds, currently 3 occupied
    mockPrisma.hostelRoom.findUnique.mockResolvedValueOnce({
      id: 'room-1',
      hostelName: 'Demo Hall Boys',
      roomNumber: 'R-101',
      totalBeds: 4,
      bedAllocations: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }],
    });

    const allocation = await service.allocateBed({
      campusId: 'campus-boys-1',
      roomId: 'room-1',
      bedLabel: 'BED-DEMO-R101-B4',
      studentId: 'st-ali-1',
      studentName: 'Demo Student 01',
      admissionNumber: 'DEMO-BC-2026-0042',
      gradeTier: 'GRADE_9',
      checkInDate: '2026-11-20',
      monthlyHostelFeePaisa: 800000,
      monthlyMessFeePaisa: 1200000,
    });

    expect(allocation.bedLabel).toBe('BED-DEMO-R101-B4');
    expect(allocation.monthlyHostelFeePaisa).toBe(800000);
    expect(allocation.monthlyMessFeePaisa).toBe(1200000);

    // Now test room full capacity (4 of 4 occupied)
    mockPrisma.hostelRoom.findUnique.mockResolvedValueOnce({
      id: 'room-1',
      hostelName: 'Demo Hall Boys',
      roomNumber: 'R-101',
      totalBeds: 4,
      bedAllocations: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }, { id: 'b4' }],
    });

    await expect(
      service.allocateBed({
        campusId: 'campus-boys-1',
        roomId: 'room-1',
        bedLabel: 'BED-DEMO-R101-B5',
        studentId: 'st-bilal-2',
        studentName: 'Demo Student 02',
        admissionNumber: 'DEMO-BC-2026-0043',
        gradeTier: 'GRADE_9',
        checkInDate: '2026-11-20',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('3. should reject allocation if student is already allocated an active bed', async () => {
    mockPrisma.hostelRoom.findUnique.mockResolvedValueOnce({
      id: 'room-1',
      totalBeds: 4,
      bedAllocations: [],
    });

    mockPrisma.bedAllocation.findFirst.mockResolvedValueOnce({
      id: 'existing-alloc',
      bedLabel: 'BED-DEMO-R102-B1',
    });

    await expect(
      service.allocateBed({
        campusId: 'campus-boys-1',
        roomId: 'room-1',
        bedLabel: 'BED-DEMO-R101-B1',
        studentId: 'st-ali-1',
        studentName: 'Demo Student 01',
        admissionNumber: 'DEMO-BC-2026-0042',
        gradeTier: 'GRADE_9',
        checkInDate: '2026-11-20',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('4. should checkout and vacate bed allocation', async () => {
    mockPrisma.bedAllocation.findFirst.mockResolvedValueOnce({
      id: 'alloc-1',
      campusId: 'campus-boys-1',
      studentName: 'Demo Student 01',
      bedLabel: 'BED-DEMO-R101-B1',
      status: BedStatus.OCCUPIED,
    });

    const vacated = await service.checkoutBed('campus-boys-1', 'alloc-1');
    expect(vacated.status).toBe(BedStatus.AVAILABLE);
    expect(mockPrisma.bedAllocation.update).toHaveBeenCalled();
  });

  it('5. should mark daily boarding roll call across morning wakeup, evening prep, and night curfew', async () => {
    const result = await service.markBoardingAttendance(
      {
        campusId: 'campus-boys-1',
        date: '2026-11-21',
        checkpoint: BoardingAttendanceType.NIGHT_CURFEW,
        records: [
          {
            studentId: 'st-1',
            studentName: 'Demo Student 01',
            roomNumber: 'R-101',
            bedLabel: 'B1',
            status: BoardingAttendanceStatus.PRESENT,
          },
          {
            studentId: 'st-2',
            studentName: 'Demo Student 03',
            roomNumber: 'R-101',
            bedLabel: 'B2',
            status: BoardingAttendanceStatus.SICK_BAY,
            remarks: 'Fever - Resting in Campus Infirmary',
          },
        ],
      },
      'warden-uuid',
      'Demo Warden 01',
    );

    expect(result.count).toBe(2);
    expect(result.checkpoint).toBe(BoardingAttendanceType.NIGHT_CURFEW);
    expect(mockPrisma.boardingAttendance.create).toHaveBeenCalledTimes(2);
  });

  it('6. should issue hostel outpass with cryptographic QR payload', async () => {
    const outpass = await service.createOutpass(
      {
        campusId: 'campus-boys-1',
        studentId: 'st-1',
        studentName: 'Demo Student 04',
        roomNumber: 'R-102',
        outpassType: OutpassType.WEEKEND_HOME,
        departureTime: '2026-11-21T15:00:00Z',
        expectedReturnTime: '2026-11-22T19:00:00Z',
        escortName: 'Demo Guardian 01',
        escortCnic: '00000-0000000-1',
        escortPhone: '0300-0000001',
        destinationAddress: 'House 0, St 0, Demo Sector',
        reason: 'Weekend Home Visit',
      },
      'warden-uuid',
      'Chief Warden',
    );

    expect(outpass.outpassNumber).toBe('DEMO-OP-2026-0042');
    expect(outpass.status).toBe(OutpassStatus.APPROVED);
    expect(outpass.qrPayload).toContain('DEMO-HOSTEL-OUTPASS|DEMO-OP-2026-0042|Demo Student 04|');
  });

  it('7. should verify outpass departure and handle overdue return timestamp', async () => {
    // 1. DEPART
    mockPrisma.hostelOutpass.findFirst.mockResolvedValueOnce({
      id: 'op-1',
      outpassNumber: 'DEMO-OP-2026-0042',
      studentName: 'Demo Student 04',
      status: OutpassStatus.APPROVED,
      expectedReturnTime: new Date(Date.now() - 3600000), // Expected return was 1 hour ago
    });

    const departed = await service.verifyOutpass({
      campusId: 'campus-boys-1',
      outpassNumber: 'DEMO-OP-2026-0042',
      action: 'DEPART',
      gateGuardName: 'Demo Guard 01 (Gate 1)',
    });
    expect(departed.status).toBe(OutpassStatus.DEPARTED);

    // 2. Overdue RETURN
    mockPrisma.hostelOutpass.findFirst.mockResolvedValueOnce({
      id: 'op-1',
      outpassNumber: 'DEMO-OP-2026-0042',
      studentName: 'Demo Student 04',
      status: OutpassStatus.DEPARTED,
      expectedReturnTime: new Date(Date.now() - 3600000), // 1 hour overdue
    });

    const returned = await service.verifyOutpass({
      campusId: 'campus-boys-1',
      outpassNumber: 'DEMO-OP-2026-0042',
      action: 'RETURN',
      gateGuardName: 'Demo Guard 01 (Gate 1)',
    });
    expect(returned.status).toBe(OutpassStatus.OVERDUE);
  });

  it('8. should generate monthly mess billing with balanced double-entry General Ledger journal entry', async () => {
    mockPrisma.bedAllocation.findMany.mockResolvedValueOnce([
      {
        id: 'b1',
        studentName: 'Demo Student 01',
        monthlyMessFeePaisa: 1200000n, // Rs. 12,000
        monthlyHostelFeePaisa: 800000n, // Rs. 8,000
      },
      {
        id: 'b2',
        studentName: 'Demo Student 04',
        monthlyMessFeePaisa: 1200000n, // Rs. 12,000
        monthlyHostelFeePaisa: 800000n, // Rs. 8,000
      },
    ]);

    const result = await service.generateMonthlyMessBill({
      campusId: 'campus-boys-1',
      billingMonth: '2026-11',
    });

    expect(result.totalBoardersBilled).toBe(2);
    expect(result.totalMessPaisa).toBe(2400000); // Rs. 24,000
    expect(result.totalRoomRentPaisa).toBe(1600000); // Rs. 16,000
    expect(result.totalBilledPaisa).toBe(4000000); // Rs. 40,000
    expect(result.isBalanced).toBe(true);

    // Verify Debits === Credits Invariant
    const totalDebits = result.debits.reduce((sum, d) => sum + d.amountPaisa, 0);
    const totalCredits = result.credits.reduce((sum, c) => sum + c.amountPaisa, 0);
    expect(totalDebits).toBe(totalCredits);
    expect(totalDebits).toBe(4000000);
  });

  it('9. should log mess ration procurement expense with balanced GL debit/credit invariant', async () => {
    const expense = await service.logMessRationExpense({
      campusId: 'campus-boys-1',
      vendorName: 'Cantonment Grain & Meat Suppliers',
      invoiceNumber: 'INV-CANTT-8821',
      amountPaisa: 3500000, // Rs. 35,000
      description: 'Weekly Chicken, Mutton, Rice & Flour Procurement for Jinnah Hall Mess',
    });

    expect(expense.isBalanced).toBe(true);
    expect(expense.debitAccount).toBe('5060-MESS-EXP');
    expect(expense.creditAccount).toBe('1010-CASH');
    expect(expense.amountPaisa).toBe(3500000);
  });
});
