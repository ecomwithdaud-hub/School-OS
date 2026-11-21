import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { CreateRouteDto } from './dto/create-route.dto';
import { IssueBusPassDto } from './dto/issue-bus-pass.dto';
import { RecordVehicleExpenseDto } from './dto/record-expense.dto';
import { MarkTripManifestDto } from './dto/trip-manifest.dto';
import { UserContext } from '@school-os/rbac';
import {
  VehicleDto,
  TransportRouteDto,
  StudentBusPassDto,
  VehicleExpenseDto,
  TripLogDto,
} from '@school-os/shared-types';

@Injectable()
export class TransportService {
  private readonly logger = new Logger(TransportService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists all vehicles in the school fleet with driver, fitness, and capacity details.
   */
  async listVehicles(user: UserContext, campusId?: string): Promise<VehicleDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;

    const vehicles = await this.prisma.vehicle.findMany({
      where,
      orderBy: { registrationNo: 'asc' },
      include: {
        campus: { select: { name: true } },
      },
    });

    return vehicles.map((v) => ({
      id: v.id,
      schoolId: v.schoolId,
      campusId: v.campusId,
      campusName: v.campus.name,
      registrationNo: v.registrationNo,
      model: v.model,
      type: v.type as any,
      seatingCapacity: v.seatingCapacity,
      driverName: v.driverName || undefined,
      driverPhone: v.driverPhone || undefined,
      driverCnic: v.driverCnic || undefined,
      conductorName: v.conductorName || undefined,
      conductorPhone: v.conductorPhone || undefined,
      fitnessExpiry: v.fitnessExpiry.toISOString().split('T')[0],
      insuranceExpiry: v.insuranceExpiry?.toISOString().split('T')[0],
      odometerKm: v.odometerKm,
      status: v.status as any,
      createdAt: v.createdAt,
    }));
  }

  /**
   * Registers a new vehicle into the school fleet.
   */
  async registerVehicle(user: UserContext, dto: CreateVehicleDto): Promise<VehicleDto> {
    const existing = await this.prisma.vehicle.findUnique({
      where: {
        schoolId_registrationNo: {
          schoolId: user.schoolId,
          registrationNo: dto.registrationNo.toUpperCase(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Vehicle with registration ${dto.registrationNo} is already registered.`);
    }

    const vehicle = await this.prisma.vehicle.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        registrationNo: dto.registrationNo.toUpperCase(),
        model: dto.model,
        type: dto.type as any,
        seatingCapacity: dto.seatingCapacity,
        driverName: dto.driverName,
        driverPhone: dto.driverPhone,
        driverCnic: dto.driverCnic,
        conductorName: dto.conductorName,
        conductorPhone: dto.conductorPhone,
        fitnessExpiry: new Date(dto.fitnessExpiry),
        odometerKm: dto.odometerKm || 0,
        status: 'ACTIVE',
      },
      include: {
        campus: { select: { name: true } },
      },
    });

    this.logger.log(`Vehicle registered: regNo=${vehicle.registrationNo}, capacity=${vehicle.seatingCapacity}`);

    return {
      id: vehicle.id,
      schoolId: vehicle.schoolId,
      campusId: vehicle.campusId,
      campusName: vehicle.campus.name,
      registrationNo: vehicle.registrationNo,
      model: vehicle.model,
      type: vehicle.type as any,
      seatingCapacity: vehicle.seatingCapacity,
      driverName: vehicle.driverName || undefined,
      driverPhone: vehicle.driverPhone || undefined,
      driverCnic: vehicle.driverCnic || undefined,
      conductorName: vehicle.conductorName || undefined,
      conductorPhone: vehicle.conductorPhone || undefined,
      fitnessExpiry: vehicle.fitnessExpiry.toISOString().split('T')[0],
      odometerKm: vehicle.odometerKm,
      status: vehicle.status as any,
      createdAt: vehicle.createdAt,
    };
  }

  /**
   * Lists all transport routes with allocated student passengers and stops network.
   */
  async listRoutes(user: UserContext, campusId?: string): Promise<TransportRouteDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;

    const routes = await this.prisma.transportRoute.findMany({
      where,
      orderBy: { routeCode: 'asc' },
      include: {
        campus: { select: { name: true } },
        vehicle: true,
        stops: { orderBy: { stopOrder: 'asc' } },
        enrollments: { where: { status: 'ACTIVE' } },
      },
    });

    return routes.map((r) => ({
      id: r.id,
      schoolId: r.schoolId,
      campusId: r.campusId,
      campusName: r.campus.name,
      routeCode: r.routeCode,
      routeName: r.routeName,
      vehicleId: r.vehicleId,
      vehicleRegNo: r.vehicle.registrationNo,
      vehicleModel: r.vehicle.model,
      vehicleCapacity: r.vehicle.seatingCapacity,
      driverName: r.vehicle.driverName || 'Designated Driver',
      driverPhone: r.vehicle.driverPhone || '',
      conductorName: r.vehicle.conductorName || undefined,
      status: r.status as any,
      totalStops: r.stops.length,
      allocatedStudentsCount: r.enrollments.length,
      stops: r.stops.map((s) => ({
        id: s.id,
        routeId: s.routeId,
        stopOrder: s.stopOrder,
        stopName: s.stopName,
        stopNameUrdu: s.stopNameUrdu || undefined,
        landmark: s.landmark || undefined,
        morningPickupTime: s.morningPickupTime,
        afternoonDropoffTime: s.afternoonDropoffTime,
        monthlyFarePaisa: Number(s.monthlyFarePaisa),
      })),
      createdAt: r.createdAt,
    }));
  }

  /**
   * Defines a new sequential transport route with stops, timings, and fare tiers.
   */
  async createRoute(user: UserContext, dto: CreateRouteDto): Promise<TransportRouteDto> {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${dto.vehicleId} not found`);
    }

    if (vehicle.schoolId !== user.schoolId) {
      throw new BadRequestException('Cross-tenant vehicle assignment prohibited');
    }

    const route = await this.prisma.$transaction(async (tx) => {
      const createdRoute = await tx.transportRoute.create({
        data: {
          schoolId: user.schoolId,
          campusId: dto.campusId,
          vehicleId: dto.vehicleId,
          routeCode: dto.routeCode.toUpperCase(),
          routeName: dto.routeName,
          status: 'ACTIVE',
        },
        include: {
          campus: { select: { name: true } },
          vehicle: true,
        },
      });

      // Insert sequential stops
      for (const s of dto.stops) {
        await tx.routeStop.create({
          data: {
            routeId: createdRoute.id,
            stopOrder: s.stopOrder,
            stopName: s.stopName,
            stopNameUrdu: s.stopNameUrdu,
            landmark: s.landmark,
            morningPickupTime: s.morningPickupTime,
            afternoonDropoffTime: s.afternoonDropoffTime,
            monthlyFarePaisa: BigInt(s.monthlyFarePaisa),
          },
        });
      }

      const fullRoute = await tx.transportRoute.findUnique({
        where: { id: createdRoute.id },
        include: {
          campus: { select: { name: true } },
          vehicle: true,
          stops: { orderBy: { stopOrder: 'asc' } },
          enrollments: true,
        },
      });

      return fullRoute!;
    });

    this.logger.log(`Route created: code=${route.routeCode}, stops=${route.stops.length}`);

    return {
      id: route.id,
      schoolId: route.schoolId,
      campusId: route.campusId,
      campusName: route.campus.name,
      routeCode: route.routeCode,
      routeName: route.routeName,
      vehicleId: route.vehicleId,
      vehicleRegNo: route.vehicle.registrationNo,
      vehicleModel: route.vehicle.model,
      vehicleCapacity: route.vehicle.seatingCapacity,
      driverName: route.vehicle.driverName || 'Designated Driver',
      driverPhone: route.vehicle.driverPhone || '',
      conductorName: route.vehicle.conductorName || undefined,
      status: route.status as any,
      totalStops: route.stops.length,
      allocatedStudentsCount: 0,
      stops: route.stops.map((s) => ({
        id: s.id,
        routeId: s.routeId,
        stopOrder: s.stopOrder,
        stopName: s.stopName,
        stopNameUrdu: s.stopNameUrdu || undefined,
        landmark: s.landmark || undefined,
        morningPickupTime: s.morningPickupTime,
        afternoonDropoffTime: s.afternoonDropoffTime,
        monthlyFarePaisa: Number(s.monthlyFarePaisa),
      })),
      createdAt: route.createdAt,
    };
  }

  /**
   * Enrolls a student into a transport route & stop and issues a digital Bus Pass with QR payload.
   * Enforces vehicle seating capacity limit.
   */
  async issueBusPass(user: UserContext, dto: IssueBusPassDto): Promise<StudentBusPassDto> {
    const student = await this.prisma.student.findUnique({
      where: { id: dto.studentId },
      include: {
        family: true,
        enrollments: {
          where: { status: 'ACTIVE' },
          include: { section: { include: { campus: true } } },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student ${dto.studentId} not found`);
    }

    const route = await this.prisma.transportRoute.findUnique({
      where: { id: dto.routeId },
      include: {
        campus: true,
        vehicle: true,
        stops: true,
        enrollments: { where: { status: 'ACTIVE' } },
      },
    });

    if (!route) {
      throw new NotFoundException(`Route ${dto.routeId} not found`);
    }

    const stop = route.stops.find((s) => s.id === dto.stopId);
    if (!stop) {
      throw new BadRequestException(`Stop ${dto.stopId} does not belong to route ${route.routeCode}`);
    }

    // Vehicle Seating Capacity Enactment:
    if (route.enrollments.length >= route.vehicle.seatingCapacity) {
      throw new BadRequestException(
        `Vehicle capacity exceeded! Route ${route.routeCode} assigned vehicle (${route.vehicle.registrationNo}) has maximum capacity of ${route.vehicle.seatingCapacity} seats.`
      );
    }

    const passNumber = `BP-${route.routeCode}-${student.admissionNo}`;

    const enrollment = await this.prisma.studentTransportEnrollment.upsert({
      where: {
        studentId_routeId: {
          studentId: student.id,
          routeId: route.id,
        },
      },
      update: {
        stopId: stop.id,
        emergencyContact: dto.emergencyContact,
        validUntil: new Date(dto.validUntil),
        status: 'ACTIVE',
      },
      create: {
        studentId: student.id,
        routeId: route.id,
        stopId: stop.id,
        passNumber,
        emergencyContact: dto.emergencyContact,
        validUntil: new Date(dto.validUntil),
        status: 'ACTIVE',
      },
    });

    // Create Outbox Notification event
    await this.prisma.outboxEvent.create({
      data: {
        schoolId: user.schoolId,
        eventType: 'BUS_PASS_ISSUED',
        payload: {
          passNumber,
          studentName: student.fullName,
          admissionNo: student.admissionNo,
          routeCode: route.routeCode,
          stopName: stop.stopName,
          vehicleRegNo: route.vehicle.registrationNo,
        },
        status: 'PENDING',
      },
    });

    const activeEnrollment = student.enrollments[0];
    const classGrade = activeEnrollment
      ? `Grade ${activeEnrollment.section.gradeTier}-${activeEnrollment.section.name}`
      : 'Active Student';

    const farePaisa = Number(stop.monthlyFarePaisa);
    const farePKR = `Rs. ${(farePaisa / 100).toLocaleString('en-PK')}`;

    const qrPayload = JSON.stringify({
      passNo: passNumber,
      studentId: student.id,
      adm: student.admissionNo,
      route: route.routeCode,
      stop: stop.stopName,
      valid: dto.validUntil,
    });

    this.logger.log(`Bus pass issued: passNumber=${passNumber}, student=${student.fullName}`);

    return {
      id: enrollment.id,
      passNumber,
      studentId: student.id,
      studentName: student.fullName,
      admissionNo: student.admissionNo,
      familyCode: student.family.familyCode,
      classGrade,
      campusName: route.campus.name,
      routeId: route.id,
      routeCode: route.routeCode,
      routeName: route.routeName,
      stopId: stop.id,
      stopName: stop.stopName,
      morningPickupTime: stop.morningPickupTime,
      afternoonDropoffTime: stop.afternoonDropoffTime,
      vehicleRegNo: route.vehicle.registrationNo,
      driverName: route.vehicle.driverName || 'Designated Driver',
      driverPhone: route.vehicle.driverPhone || '',
      conductorName: route.vehicle.conductorName || undefined,
      conductorPhone: route.vehicle.conductorPhone || undefined,
      monthlyFarePaisa: farePaisa,
      monthlyFarePKR: farePKR,
      status: enrollment.status as any,
      issuedAt: enrollment.createdAt.toISOString().split('T')[0],
      validUntil: enrollment.validUntil.toISOString().split('T')[0],
      emergencyContact: enrollment.emergencyContact,
      qrPayload,
    };
  }

  /**
   * Retrieves active bus pass for a given student.
   */
  async getStudentBusPass(user: UserContext, studentId: string): Promise<StudentBusPassDto> {
    const enrollment = await this.prisma.studentTransportEnrollment.findFirst({
      where: {
        studentId,
        status: 'ACTIVE',
      },
      include: {
        student: {
          include: {
            family: true,
            enrollments: {
              where: { status: 'ACTIVE' },
              include: { section: true },
            },
          },
        },
        route: {
          include: {
            campus: true,
            vehicle: true,
          },
        },
        stop: true,
      },
    });

    if (!enrollment) {
      throw new NotFoundException(`No active bus pass found for student ${studentId}`);
    }

    const activeEnrollment = enrollment.student.enrollments[0];
    const classGrade = activeEnrollment
      ? `Grade ${activeEnrollment.section.gradeTier}-${activeEnrollment.section.name}`
      : 'Active Student';

    const farePaisa = Number(enrollment.stop.monthlyFarePaisa);
    const farePKR = `Rs. ${(farePaisa / 100).toLocaleString('en-PK')}`;

    return {
      id: enrollment.id,
      passNumber: enrollment.passNumber,
      studentId: enrollment.studentId,
      studentName: enrollment.student.fullName,
      admissionNo: enrollment.student.admissionNo,
      familyCode: enrollment.student.family.familyCode,
      classGrade,
      campusName: enrollment.route.campus.name,
      routeId: enrollment.route.id,
      routeCode: enrollment.route.routeCode,
      routeName: enrollment.route.routeName,
      stopId: enrollment.stop.id,
      stopName: enrollment.stop.stopName,
      morningPickupTime: enrollment.stop.morningPickupTime,
      afternoonDropoffTime: enrollment.stop.afternoonDropoffTime,
      vehicleRegNo: enrollment.route.vehicle.registrationNo,
      driverName: enrollment.route.vehicle.driverName || 'Designated Driver',
      driverPhone: enrollment.route.vehicle.driverPhone || '',
      conductorName: enrollment.route.vehicle.conductorName || undefined,
      conductorPhone: enrollment.route.vehicle.conductorPhone || undefined,
      monthlyFarePaisa: farePaisa,
      monthlyFarePKR: farePKR,
      status: enrollment.status as any,
      issuedAt: enrollment.createdAt.toISOString().split('T')[0],
      validUntil: enrollment.validUntil.toISOString().split('T')[0],
      emergencyContact: enrollment.emergencyContact,
      qrPayload: JSON.stringify({ pass: enrollment.passNumber, adm: enrollment.student.admissionNo }),
    };
  }

  /**
   * Records fleet fuel or maintenance expense and posts balanced Double-Entry journal entry.
   * Debit: 5030-TRANSPORT-EXP
   * Credit: 1010-CASH (or 1020-BANK)
   */
  async recordVehicleExpense(user: UserContext, dto: RecordVehicleExpenseDto): Promise<VehicleExpenseDto> {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle ${dto.vehicleId} not found`);
    }

    // Resolve or upsert chart of accounts: 5030-TRANSPORT-EXP and 1010-CASH
    const [transportExpAcc, cashAcc] = await Promise.all([
      this.prisma.chartOfAccount.upsert({
        where: {
          schoolId_accountCode: {
            schoolId: user.schoolId,
            accountCode: '5030-TRANSPORT-EXP',
          },
        },
        update: {},
        create: {
          schoolId: user.schoolId,
          accountCode: '5030-TRANSPORT-EXP',
          name: 'School Transport & Fleet Fuel Expense',
          accountType: 'EXPENSE',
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

    if (!cashAcc) {
      throw new BadRequestException('Standard Cash account 1010-CASH not configured');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Create Vehicle Expense Record
      const expense = await tx.vehicleExpense.create({
        data: {
          schoolId: user.schoolId,
          vehicleId: vehicle.id,
          expenseType: dto.expenseType as any,
          amountPaisa: BigInt(dto.amountPaisa),
          odometerKm: dto.odometerKm,
          liters: dto.liters,
          receiptNo: dto.receiptNo,
          date: new Date(dto.date),
          notes: dto.notes,
          isPostedToLedger: true,
        },
      });

      // 2. Update Vehicle Odometer if higher
      if (dto.odometerKm > vehicle.odometerKm) {
        await tx.vehicle.update({
          where: { id: vehicle.id },
          data: { odometerKm: dto.odometerKm },
        });
      }

      // 3. Post Balanced Double-Entry Journal Entry:
      // Debit: 5030-TRANSPORT-EXP
      // Credit: 1010-CASH
      // Invariant: Debit == Credit!
      const journal = await tx.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: vehicle.campusId,
          entryDate: new Date(dto.date),
          reference: `FLEET-EXP:${dto.receiptNo}`,
          description: `Fleet ${dto.expenseType} for Vehicle ${vehicle.registrationNo} (Odo: ${dto.odometerKm} km)`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: transportExpAcc.id,
                debitPaisa: BigInt(dto.amountPaisa),
                creditPaisa: BigInt(0),
                memo: `Vehicle ${vehicle.registrationNo} ${dto.expenseType} (${dto.liters || 0} L) - Slip ${dto.receiptNo}`,
              },
              {
                accountId: cashAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(dto.amountPaisa),
                memo: `Cash payment for fleet fuel/maintenance slip ${dto.receiptNo}`,
              },
            ],
          },
        },
      });

      await tx.vehicleExpense.update({
        where: { id: expense.id },
        data: { journalEntryId: journal.id },
      });

      return {
        id: expense.id,
        vehicleId: vehicle.id,
        vehicleRegNo: vehicle.registrationNo,
        schoolId: user.schoolId,
        expenseType: dto.expenseType,
        amountPaisa: dto.amountPaisa,
        odometerKm: dto.odometerKm,
        liters: dto.liters,
        receiptNo: dto.receiptNo,
        date: dto.date,
        notes: dto.notes,
        isPostedToLedger: true,
        journalEntryId: journal.id,
        createdAt: expense.createdAt,
      };
    });

    this.logger.log(`Fleet expense posted: amountPaisa=${dto.amountPaisa}, journal=${result.journalEntryId}`);

    return result;
  }

  /**
   * Marks driver daily trip manifest (student boardings for morning pickup or afternoon dropoff).
   */
  async markTripManifest(user: UserContext, dto: MarkTripManifestDto): Promise<TripLogDto> {
    const route = await this.prisma.transportRoute.findUnique({
      where: { id: dto.routeId },
      include: {
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            student: true,
            stop: true,
          },
        },
      },
    });

    if (!route) {
      throw new NotFoundException(`Route ${dto.routeId} not found`);
    }

    const boardedMap = new Map<string, boolean>();
    dto.records.forEach((r) => boardedMap.set(r.studentId, r.boarded));

    const records = route.enrollments.map((e) => {
      const boarded = boardedMap.get(e.studentId) ?? false;
      return {
        studentId: e.studentId,
        studentName: e.student.fullName,
        admissionNo: e.student.admissionNo,
        stopName: e.stop.stopName,
        boarded,
        boardedAt: boarded ? new Date().toISOString() : undefined,
      };
    });

    const boardedCount = records.filter((r) => r.boarded).length;
    const absentCount = records.length - boardedCount;

    const trip = await this.prisma.transportTrip.upsert({
      where: {
        routeId_tripDate_tripType: {
          routeId: route.id,
          tripDate: new Date(dto.tripDate),
          tripType: dto.tripType as any,
        },
      },
      update: {
        status: 'COMPLETED',
        completedAt: new Date(),
        studentLogsJson: records as any,
      },
      create: {
        routeId: route.id,
        tripDate: new Date(dto.tripDate),
        tripType: dto.tripType as any,
        status: 'COMPLETED',
        startedAt: new Date(),
        completedAt: new Date(),
        studentLogsJson: records as any,
      },
    });

    return {
      id: trip.id,
      routeId: route.id,
      routeCode: route.routeCode,
      tripDate: dto.tripDate,
      tripType: dto.tripType,
      status: trip.status as any,
      startedAt: trip.startedAt?.toISOString(),
      completedAt: trip.completedAt?.toISOString(),
      boardedCount,
      absentCount,
      records,
    };
  }

  /**
   * Lists fleet fuel and maintenance expense history.
   */
  async listVehicleExpenses(user: UserContext, vehicleId?: string): Promise<VehicleExpenseDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (vehicleId) where.vehicleId = vehicleId;

    const expenses = await this.prisma.vehicleExpense.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        vehicle: { select: { registrationNo: true } },
      },
    });

    return expenses.map((e) => ({
      id: e.id,
      vehicleId: e.vehicleId,
      vehicleRegNo: e.vehicle.registrationNo,
      schoolId: e.schoolId,
      expenseType: e.expenseType as any,
      amountPaisa: Number(e.amountPaisa),
      odometerKm: e.odometerKm,
      liters: e.liters || undefined,
      receiptNo: e.receiptNo,
      date: e.date.toISOString().split('T')[0],
      notes: e.notes || undefined,
      isPostedToLedger: e.isPostedToLedger,
      journalEntryId: e.journalEntryId || undefined,
      createdAt: e.createdAt,
    }));
  }
}
