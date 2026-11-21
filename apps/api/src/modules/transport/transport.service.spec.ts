import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { TransportService } from './transport.service';
import { UserContext } from '@school-os/rbac';

describe('TransportService (Sprint 12 School Fleet, Routes & Bus Pass Management)', () => {
  let service: TransportService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-transport-mgr',
    schoolId: 'sch-lcphs',
    roles: [
      {
        role: 'TRANSPORT_MANAGER' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      vehicle: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      transportRoute: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      routeStop: {
        create: vi.fn(),
      },
      student: {
        findUnique: vi.fn(),
      },
      studentTransportEnrollment: {
        upsert: vi.fn(),
        findFirst: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      chartOfAccount: {
        upsert: vi.fn(),
        findUnique: vi.fn(),
      },
      vehicleExpense: {
        create: vi.fn(),
        update: vi.fn(),
        findMany: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
      transportTrip: {
        upsert: vi.fn(),
      },
      $transaction: vi.fn((callback) => callback(mockPrisma)),
    };

    service = new TransportService(mockPrisma);
  });

  describe('Fleet & Vehicle Management', () => {
    it('should list all vehicles in school fleet with driver and fitness information', async () => {
      mockPrisma.vehicle.findMany.mockResolvedValue([
        {
          id: 'veh-1',
          schoolId: 'sch-lcphs',
          campusId: 'cmp-boys',
          campus: { name: 'Boys Campus' },
          registrationNo: 'LEA-26-8910',
          model: 'Isuzu NPR 50-Seater',
          type: 'BUS',
          seatingCapacity: 50,
          driverName: 'Muhammad Tariq',
          driverPhone: '0300-1234567',
          driverCnic: '35201-1234567-1',
          conductorName: 'Abdul Majeed',
          conductorPhone: '0300-7654321',
          fitnessExpiry: new Date('2026-12-31'),
          insuranceExpiry: new Date('2026-12-31'),
          odometerKm: 45200,
          status: 'ACTIVE',
          createdAt: new Date(),
        },
      ]);

      const result = await service.listVehicles(mockUser);

      expect(result).toHaveLength(1);
      expect(result[0].registrationNo).toBe('LEA-26-8910');
      expect(result[0].seatingCapacity).toBe(50);
      expect(result[0].driverName).toBe('Muhammad Tariq');
      expect(mockPrisma.vehicle.findMany).toHaveBeenCalledWith({
        where: { schoolId: 'sch-lcphs' },
        orderBy: { registrationNo: 'asc' },
        include: { campus: { select: { name: true } } },
      });
    });

    it('should register a new fleet vehicle successfully', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue(null);
      mockPrisma.vehicle.create.mockResolvedValue({
        id: 'veh-new',
        schoolId: 'sch-lcphs',
        campusId: 'cmp-boys',
        campus: { name: 'Boys Campus' },
        registrationNo: 'LEC-26-3456',
        model: 'Toyota Coaster 29-Seater',
        type: 'COASTER',
        seatingCapacity: 29,
        driverName: 'Rashid Mahmood',
        driverPhone: '0301-9988776',
        driverCnic: '35201-9988776-3',
        conductorName: 'Shabbir Ahmad',
        conductorPhone: '0302-1122334',
        fitnessExpiry: new Date('2026-12-31'),
        odometerKm: 12500,
        status: 'ACTIVE',
        createdAt: new Date(),
      });

      const result = await service.registerVehicle(mockUser, {
        campusId: 'cmp-boys',
        registrationNo: 'lec-26-3456',
        model: 'Toyota Coaster 29-Seater',
        type: 'COASTER' as any,
        seatingCapacity: 29,
        driverName: 'Rashid Mahmood',
        driverPhone: '0301-9988776',
        driverCnic: '35201-9988776-3',
        conductorName: 'Shabbir Ahmad',
        conductorPhone: '0302-1122334',
        fitnessExpiry: '2026-12-31',
        odometerKm: 12500,
      });

      expect(result.registrationNo).toBe('LEC-26-3456');
      expect(result.seatingCapacity).toBe(29);
      expect(mockPrisma.vehicle.create).toHaveBeenCalled();
    });

    it('should reject registration if registration number already exists in school', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.registerVehicle(mockUser, {
          campusId: 'cmp-boys',
          registrationNo: 'LEA-26-8910',
          model: 'Duplicate Vehicle',
          type: 'VAN' as any,
          seatingCapacity: 15,
          fitnessExpiry: '2026-12-31',
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('Route Network & Capacity Constraints', () => {
    it('should create route with sequential stops network', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue({
        id: 'veh-1',
        schoolId: 'sch-lcphs',
        campusId: 'cmp-boys',
        seatingCapacity: 50,
      });

      const fullRoute = {
        id: 'rt-101',
        schoolId: 'sch-lcphs',
        campusId: 'cmp-boys',
        campus: { name: 'Boys Campus' },
        vehicleId: 'veh-1',
        vehicle: {
          registrationNo: 'LEA-26-8910',
          model: 'Isuzu NPR 50-Seater',
          seatingCapacity: 50,
          driverName: 'Muhammad Tariq',
          driverPhone: '0300-1234567',
          conductorName: 'Abdul Majeed',
        },
        routeCode: 'ROUTE-101',
        routeName: 'RA Bazar - Saddar Cantt Express',
        status: 'ACTIVE',
        stops: [
          {
            id: 'st-1',
            routeId: 'rt-101',
            stopOrder: 1,
            stopName: 'RA Bazar Gate',
            stopNameUrdu: 'آر اے بازار',
            landmark: 'Near Shell Pump',
            morningPickupTime: '06:45',
            afternoonDropoffTime: '14:15',
            monthlyFarePaisa: BigInt(250000), // Rs. 2,500
          },
          {
            id: 'st-2',
            routeId: 'rt-101',
            stopOrder: 2,
            stopName: 'Saddar Gol Chakkar',
            stopNameUrdu: 'صدر گول چکر',
            landmark: 'Askari Bank',
            morningPickupTime: '07:05',
            afternoonDropoffTime: '13:55',
            monthlyFarePaisa: BigInt(350000), // Rs. 3,500
          },
        ],
        enrollments: [],
        createdAt: new Date(),
      };

      mockPrisma.transportRoute.create.mockResolvedValue(fullRoute);
      mockPrisma.transportRoute.findUnique.mockResolvedValue(fullRoute);

      const result = await service.createRoute(mockUser, {
        campusId: 'cmp-boys',
        vehicleId: 'veh-1',
        routeCode: 'route-101',
        routeName: 'RA Bazar - Saddar Cantt Express',
        stops: [
          {
            stopOrder: 1,
            stopName: 'RA Bazar Gate',
            stopNameUrdu: 'آر اے بازار',
            landmark: 'Near Shell Pump',
            morningPickupTime: '06:45',
            afternoonDropoffTime: '14:15',
            monthlyFarePaisa: 250000,
          },
          {
            stopOrder: 2,
            stopName: 'Saddar Gol Chakkar',
            stopNameUrdu: 'صدر گول چکر',
            landmark: 'Askari Bank',
            morningPickupTime: '07:05',
            afternoonDropoffTime: '13:55',
            monthlyFarePaisa: 350000,
          },
        ],
      });

      expect(result.routeCode).toBe('ROUTE-101');
      expect(result.totalStops).toBe(2);
      expect(result.stops[0].monthlyFarePaisa).toBe(250000);
      expect(result.stops[1].monthlyFarePaisa).toBe(350000);
    });

    it('should strictly enforce vehicle seating capacity when issuing a bus pass', async () => {
      mockPrisma.student.findUnique.mockResolvedValue({
        id: 'std-over-limit',
        fullName: 'Bilal Khan',
        admissionNo: 'LCPHS-2026-999',
        family: { familyCode: 'FAM-999' },
        enrollments: [{ section: { gradeTier: '10', name: 'A', campus: { name: 'Boys Campus' } } }],
      });

      mockPrisma.transportRoute.findUnique.mockResolvedValue({
        id: 'rt-101',
        routeCode: 'ROUTE-101',
        routeName: 'RA Bazar Express',
        vehicle: {
          registrationNo: 'LEA-26-8910',
          seatingCapacity: 2, // Low capacity test limit
        },
        stops: [{ id: 'stop-1', stopName: 'RA Bazar', monthlyFarePaisa: BigInt(250000) }],
        enrollments: [{ id: 'enr-1' }, { id: 'enr-2' }], // 2 active passengers already!
      });

      await expect(
        service.issueBusPass(mockUser, {
          studentId: 'std-over-limit',
          routeId: 'rt-101',
          stopId: 'stop-1',
          emergencyContact: '0300-1122334',
          validUntil: '2026-12-31',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should issue digital bus pass with QR code and emergency contact', async () => {
      mockPrisma.student.findUnique.mockResolvedValue({
        id: 'std-1',
        fullName: 'Ahmed Raza',
        admissionNo: 'LCPHS-2026-001',
        family: { familyCode: 'FAM-001' },
        enrollments: [{ section: { gradeTier: '9', name: 'A', campus: { name: 'Boys Campus' } } }],
      });

      mockPrisma.transportRoute.findUnique.mockResolvedValue({
        id: 'rt-101',
        routeCode: 'ROUTE-101',
        routeName: 'RA Bazar Express',
        campus: { name: 'Boys Campus' },
        vehicle: {
          registrationNo: 'LEA-26-8910',
          seatingCapacity: 50,
          driverName: 'Muhammad Tariq',
          driverPhone: '0300-1234567',
        },
        stops: [
          {
            id: 'stop-1',
            stopName: 'RA Bazar Commercial',
            morningPickupTime: '06:45',
            afternoonDropoffTime: '14:15',
            monthlyFarePaisa: BigInt(250000),
          },
        ],
        enrollments: [{ id: 'enr-existing' }],
      });

      mockPrisma.studentTransportEnrollment.upsert.mockResolvedValue({
        id: 'pass-enr-1',
        studentId: 'std-1',
        routeId: 'rt-101',
        stopId: 'stop-1',
        passNumber: 'BP-ROUTE-101-LCPHS-2026-001',
        emergencyContact: '0300-9876543',
        status: 'ACTIVE',
        validUntil: new Date('2026-12-31'),
        createdAt: new Date('2026-01-01'),
      });

      mockPrisma.outboxEvent.create.mockResolvedValue({});

      const pass = await service.issueBusPass(mockUser, {
        studentId: 'std-1',
        routeId: 'rt-101',
        stopId: 'stop-1',
        emergencyContact: '0300-9876543',
        validUntil: '2026-12-31',
      });

      expect(pass.passNumber).toBe('BP-ROUTE-101-LCPHS-2026-001');
      expect(pass.studentName).toBe('Ahmed Raza');
      expect(pass.monthlyFarePaisa).toBe(250000);
      expect(pass.monthlyFarePKR).toBe('Rs. 2,500');
      expect(pass.qrPayload).toBeDefined();
      expect(mockPrisma.outboxEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: 'BUS_PASS_ISSUED',
          }),
        })
      );
    });
  });

  describe('Fleet Fuel & Maintenance Ledger Invariant', () => {
    it('should log vehicle expense and post balanced double-entry GL journal', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue({
        id: 'veh-1',
        campusId: 'cmp-boys',
        registrationNo: 'LEA-26-8910',
        odometerKm: 45000,
      });

      mockPrisma.chartOfAccount.upsert.mockResolvedValue({
        id: 'acc-transport-exp',
        accountCode: '5030-TRANSPORT-EXP',
      });

      mockPrisma.chartOfAccount.findUnique.mockResolvedValue({
        id: 'acc-cash',
        accountCode: '1010-CASH',
      });

      mockPrisma.vehicleExpense.create.mockResolvedValue({
        id: 'exp-1',
        schoolId: 'sch-lcphs',
        vehicleId: 'veh-1',
        amountPaisa: BigInt(1850000), // Rs. 18,500
        createdAt: new Date(),
      });

      mockPrisma.journalEntry.create.mockResolvedValue({
        id: 'je-fleet-exp-101',
      });

      const expense = await service.recordVehicleExpense(mockUser, {
        vehicleId: 'veh-1',
        expenseType: 'FUEL' as any,
        amountPaisa: 1850000,
        odometerKm: 45350,
        liters: 65,
        receiptNo: 'PSO-OCT-9982',
        date: '2026-11-21',
        notes: 'Full diesel tank at PSO Saddar Cantt',
      });

      expect(expense.amountPaisa).toBe(1850000);
      expect(expense.isPostedToLedger).toBe(true);
      expect(expense.journalEntryId).toBe('je-fleet-exp-101');

      // Verify double-entry ledger balance:
      expect(mockPrisma.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reference: 'FLEET-EXP:PSO-OCT-9982',
            lines: {
              create: [
                expect.objectContaining({
                  accountId: 'acc-transport-exp',
                  debitPaisa: BigInt(1850000),
                  creditPaisa: BigInt(0),
                }),
                expect.objectContaining({
                  accountId: 'acc-cash',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(1850000),
                }),
              ],
            },
          }),
        })
      );

      // Verify odometer update
      expect(mockPrisma.vehicle.update).toHaveBeenCalledWith({
        where: { id: 'veh-1' },
        data: { odometerKm: 45350 },
      });
    });
  });

  describe('Conductor Trip Manifest Boarding Check', () => {
    it('should record student boarding status and calculate manifest totals', async () => {
      mockPrisma.transportRoute.findUnique.mockResolvedValue({
        id: 'rt-101',
        routeCode: 'ROUTE-101',
        enrollments: [
          {
            studentId: 'std-1',
            student: { fullName: 'Hamza Ali', admissionNo: 'LCPHS-2026-001' },
            stop: { stopName: 'RA Bazar' },
          },
          {
            studentId: 'std-2',
            student: { fullName: 'Usman Farooq', admissionNo: 'LCPHS-2026-002' },
            stop: { stopName: 'Saddar Cantt' },
          },
        ],
      });

      mockPrisma.transportTrip.upsert.mockResolvedValue({
        id: 'trip-today',
        status: 'COMPLETED',
        startedAt: new Date(),
        completedAt: new Date(),
      });

      const manifest = await service.markTripManifest(mockUser, {
        routeId: 'rt-101',
        tripDate: '2026-11-21',
        tripType: 'MORNING_PICKUP' as any,
        records: [
          { studentId: 'std-1', boarded: true },
          { studentId: 'std-2', boarded: false },
        ],
      });

      expect(manifest.routeCode).toBe('ROUTE-101');
      expect(manifest.boardedCount).toBe(1);
      expect(manifest.absentCount).toBe(1);
      expect(manifest.records[0].boarded).toBe(true);
      expect(manifest.records[1].boarded).toBe(false);
      expect(mockPrisma.transportTrip.upsert).toHaveBeenCalled();
    });
  });
});
