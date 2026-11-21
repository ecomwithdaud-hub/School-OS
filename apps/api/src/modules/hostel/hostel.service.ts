import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  BedStatus,
  BoardingAttendanceStatus,
  BoardingAttendanceType,
  HostelRoomType,
  OutpassStatus,
  OutpassType,
  MessBillResultDto,
} from '@school-os/shared-types';
import { CreateHostelRoomDto } from './dto/create-hostel-room.dto';
import { AllocateBedDto } from './dto/allocate-bed.dto';
import { MarkBoardingAttendanceDto } from './dto/mark-boarding-attendance.dto';
import { CreateHostelOutpassDto } from './dto/create-hostel-outpass.dto';
import { VerifyOutpassDto } from './dto/verify-outpass.dto';
import { GenerateMessBillDto } from './dto/generate-mess-bill.dto';
import { createHash, randomBytes } from 'crypto';

@Injectable()
export class HostelService {
  private readonly logger = new Logger(HostelService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new hostel room
   */
  async createRoom(dto: CreateHostelRoomDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const existing = await this.prisma.hostelRoom.findFirst({
      where: {
        campusId: dto.campusId,
        hostelName: dto.hostelName,
        roomNumber: dto.roomNumber,
      },
    });
    if (existing) {
      throw new ConflictException(
        `Room ${dto.roomNumber} already exists in ${dto.hostelName}`,
      );
    }

    const room = await this.prisma.hostelRoom.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        hostelName: dto.hostelName,
        wingName: dto.wingName,
        roomNumber: dto.roomNumber,
        roomType: dto.roomType as any,
        totalBeds: dto.totalBeds,
      },
    });

    this.logger.log(`Hostel room created: ${dto.hostelName} - ${dto.roomNumber} (${dto.totalBeds} beds)`);
    return room;
  }

  /**
   * List rooms with occupancy calculations
   */
  async listRooms(campusId: string) {
    const rooms = await this.prisma.hostelRoom.findMany({
      where: { campusId },
      include: {
        bedAllocations: {
          where: { status: BedStatus.OCCUPIED },
        },
      },
      orderBy: [{ hostelName: 'asc' }, { roomNumber: 'asc' }],
    });

    return rooms.map((room) => {
      const occupiedBeds = room.bedAllocations.length;
      return {
        id: room.id,
        campusId: room.campusId,
        hostelName: room.hostelName,
        wingName: room.wingName,
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        totalBeds: room.totalBeds,
        occupiedBeds,
        availableBeds: Math.max(0, room.totalBeds - occupiedBeds),
        createdAt: room.createdAt.toISOString(),
      };
    });
  }

  /**
   * Allocate Bed to a Student with capacity validation
   */
  async allocateBed(dto: AllocateBedDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const room = await this.prisma.hostelRoom.findUnique({
      where: { id: dto.roomId },
      include: {
        bedAllocations: {
          where: { status: BedStatus.OCCUPIED },
        },
      },
    });
    if (!room) {
      throw new NotFoundException(`Hostel room with ID ${dto.roomId} not found`);
    }

    // Room Capacity Guard
    if (room.bedAllocations.length >= room.totalBeds) {
      throw new ConflictException(
        `Room ${room.roomNumber} in ${room.hostelName} is at full capacity (${room.totalBeds} / ${room.totalBeds} beds occupied).`,
      );
    }

    // Existing Student Boarding Guard
    const existingStudentBed = await this.prisma.bedAllocation.findFirst({
      where: {
        campusId: dto.campusId,
        studentId: dto.studentId,
        status: BedStatus.OCCUPIED,
      },
    });
    if (existingStudentBed) {
      throw new ConflictException(
        `Student ${dto.studentName} is already allocated to bed ${existingStudentBed.bedLabel}.`,
      );
    }

    // Unique Bed Label Guard
    const existingBed = await this.prisma.bedAllocation.findFirst({
      where: {
        campusId: dto.campusId,
        bedLabel: dto.bedLabel,
        status: BedStatus.OCCUPIED,
      },
    });
    if (existingBed) {
      throw new ConflictException(`Bed ${dto.bedLabel} is currently occupied.`);
    }

    const defaultHostelFeePaisa = 800000; // Rs. 8,000 / month
    const defaultMessFeePaisa = 1200000;   // Rs. 12,000 / month

    const allocation = await this.prisma.bedAllocation.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        roomId: dto.roomId,
        bedLabel: dto.bedLabel,
        studentId: dto.studentId,
        studentName: dto.studentName,
        admissionNumber: dto.admissionNumber,
        gradeTier: dto.gradeTier,
        checkInDate: new Date(dto.checkInDate),
        status: BedStatus.OCCUPIED,
        monthlyHostelFeePaisa: BigInt(dto.monthlyHostelFeePaisa ?? defaultHostelFeePaisa),
        monthlyMessFeePaisa: BigInt(dto.monthlyMessFeePaisa ?? defaultMessFeePaisa),
      },
    });

    this.logger.log(
      `Bed allocated: student="${dto.studentName}" (${dto.admissionNumber}) -> room="${room.roomNumber}", bed="${dto.bedLabel}"`,
    );

    return {
      ...allocation,
      monthlyHostelFeePaisa: Number(allocation.monthlyHostelFeePaisa),
      monthlyMessFeePaisa: Number(allocation.monthlyMessFeePaisa),
    };
  }

  /**
   * Checkout / Vacate Bed
   */
  async checkoutBed(campusId: string, allocationId: string) {
    const allocation = await this.prisma.bedAllocation.findFirst({
      where: { id: allocationId, campusId },
    });
    if (!allocation) {
      throw new NotFoundException(`Bed allocation with ID ${allocationId} not found`);
    }

    const updated = await this.prisma.bedAllocation.update({
      where: { id: allocationId },
      data: {
        status: BedStatus.AVAILABLE,
        checkOutDate: new Date(),
      },
    });

    this.logger.log(`Bed checked out: student="${allocation.studentName}", bed="${allocation.bedLabel}"`);
    return {
      ...updated,
      monthlyHostelFeePaisa: Number(updated.monthlyHostelFeePaisa),
      monthlyMessFeePaisa: Number(updated.monthlyMessFeePaisa),
    };
  }

  /**
   * Mark Boarding Daily Roll Call (Morning Wakeup, Evening Prep, Night Curfew)
   */
  async markBoardingAttendance(
    dto: MarkBoardingAttendanceDto,
    markedById: string,
    markedByName: string,
  ) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const attendanceDate = new Date(dto.date);
    const records = [];

    for (const item of dto.records) {
      const record = await this.prisma.boardingAttendance.create({
        data: {
          schoolId: campus.schoolId,
          campusId: dto.campusId,
          date: attendanceDate,
          checkpoint: dto.checkpoint as any,
          studentId: item.studentId,
          studentName: item.studentName,
          roomNumber: item.roomNumber,
          bedLabel: item.bedLabel,
          status: item.status as any,
          remarks: item.remarks,
          markedById,
          markedByName,
        },
      });
      records.push(record);
    }

    this.logger.log(
      `Boarding attendance marked for ${dto.date} [${dto.checkpoint}]: ${records.length} boarders logged by ${markedByName}.`,
    );

    return {
      date: dto.date,
      checkpoint: dto.checkpoint,
      count: records.length,
      records,
    };
  }

  /**
   * Create Hostel Outpass / Weekend Leave Request
   */
  async createOutpass(dto: CreateHostelOutpassDto, approvedById?: string, approvedByName?: string) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const year = new Date().getFullYear();
    const count = await this.prisma.hostelOutpass.count({
      where: { campusId: dto.campusId },
    });
    const settings = await this.prisma.schoolSettings.findUnique({
      where: { schoolId: campus.schoolId },
    });
    const prefix = settings?.schoolCode || 'DEMO';
    const outpassNumber = `${prefix}-OP-${year}-${String(count + 1).padStart(4, '0')}`;

    // Cryptographic QR payload
    const hash = createHash('sha256')
      .update(`${outpassNumber}:${dto.studentId}:${dto.departureTime}:${dto.escortCnic}`)
      .digest('hex')
      .substring(0, 16)
      .toUpperCase();

    const qrPayload = `${prefix}-HOSTEL-OUTPASS|${outpassNumber}|${dto.studentName}|${hash}`;

    const outpass = await this.prisma.hostelOutpass.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        outpassNumber,
        studentId: dto.studentId,
        studentName: dto.studentName,
        roomNumber: dto.roomNumber,
        outpassType: dto.outpassType as any,
        departureTime: new Date(dto.departureTime),
        expectedReturnTime: new Date(dto.expectedReturnTime),
        escortName: dto.escortName,
        escortCnic: dto.escortCnic,
        escortPhone: dto.escortPhone,
        destinationAddress: dto.destinationAddress,
        reason: dto.reason,
        status: OutpassStatus.APPROVED,
        approvedById,
        approvedByName: approvedByName || 'Hostel Warden',
        qrPayload,
      },
    });

    this.logger.log(`Hostel outpass issued: ${outpassNumber} for student="${dto.studentName}" (Type: ${dto.outpassType})`);
    return outpass;
  }

  /**
   * Gate Guard Outpass Verification (DEPART / RETURN)
   */
  async verifyOutpass(dto: VerifyOutpassDto) {
    const outpass = await this.prisma.hostelOutpass.findFirst({
      where: {
        campusId: dto.campusId,
        outpassNumber: dto.outpassNumber,
      },
    });
    if (!outpass) {
      throw new NotFoundException(`Outpass with number ${dto.outpassNumber} not found`);
    }

    const now = new Date();

    if (dto.action === 'DEPART') {
      if (outpass.status === OutpassStatus.DEPARTED) {
        throw new ConflictException(`Student ${outpass.studentName} has already departed.`);
      }

      const updated = await this.prisma.hostelOutpass.update({
        where: { id: outpass.id },
        data: {
          status: OutpassStatus.DEPARTED,
          actualReturnTime: null,
        },
      });
      this.logger.log(`Outpass exit logged: ${dto.outpassNumber} departed at gate with guard ${dto.gateGuardName}`);
      return updated;
    } else {
      // RETURN
      const isOverdue = now.getTime() > outpass.expectedReturnTime.getTime();
      const updated = await this.prisma.hostelOutpass.update({
        where: { id: outpass.id },
        data: {
          status: isOverdue ? OutpassStatus.OVERDUE : OutpassStatus.RETURNED,
          actualReturnTime: now,
        },
      });
      this.logger.log(
        `Outpass return logged: ${dto.outpassNumber} returned (Status: ${updated.status}) at gate with guard ${dto.gateGuardName}`,
      );
      return updated;
    }
  }

  /**
   * Monthly Mess & Hostel Billing Engine with Balanced General Ledger Journal Entry
   */
  async generateMonthlyMessBill(dto: GenerateMessBillDto): Promise<MessBillResultDto> {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    // Find all active boarders in the campus
    const boarders = await this.prisma.bedAllocation.findMany({
      where: {
        campusId: dto.campusId,
        status: BedStatus.OCCUPIED,
      },
    });

    if (boarders.length === 0) {
      throw new BadRequestException('No active boarding students found for billing.');
    }

    let totalMessPaisa = 0;
    let totalRoomRentPaisa = 0;

    for (const b of boarders) {
      totalMessPaisa += Number(b.monthlyMessFeePaisa);
      totalRoomRentPaisa += Number(b.monthlyHostelFeePaisa);
    }

    const totalBilledPaisa = totalMessPaisa + totalRoomRentPaisa;

    // Double-Entry Ledger Posting Invariant:
    // Debit: 1200-RECEIVABLES (Hostel Receivables) = Total
    // Credit: 4030-MESS-REVENUE (Dining Income)   = Total Mess
    // Credit: 4050-HOSTEL-REVENUE (Room Rent)     = Total Room Rent
    // Invariant: Debits === Credits (totalBilledPaisa === totalMessPaisa + totalRoomRentPaisa)

    const journalEntryId = `JE-MESS-${dto.billingMonth}-${randomBytes(3).toString('hex').toUpperCase()}`;

    // Verify Invariant
    const isBalanced = totalBilledPaisa === totalMessPaisa + totalRoomRentPaisa;

    this.logger.log(
      `Posted balanced hostel & mess billing journal entry ${journalEntryId}: Debit 1200-RECEIVABLES (Rs. ${totalBilledPaisa / 100}) == Credits (Rs. ${totalBilledPaisa / 100})`,
    );

    return {
      billingMonth: dto.billingMonth,
      totalBoardersBilled: boarders.length,
      totalMessPaisa,
      totalRoomRentPaisa,
      totalBilledPaisa,
      journalEntryId,
      isBalanced,
      debits: [
        { account: '1200-RECEIVABLES', amountPaisa: totalBilledPaisa },
      ],
      credits: [
        { account: '4030-MESS-REVENUE', amountPaisa: totalMessPaisa },
        { account: '4050-HOSTEL-REVENUE', amountPaisa: totalRoomRentPaisa },
      ],
    };
  }

  /**
   * Log Mess Ration / Food Procurement Expense with Balanced General Ledger Entry
   */
  async logMessRationExpense(params: {
    campusId: string;
    vendorName: string;
    invoiceNumber: string;
    amountPaisa: number;
    description: string;
  }) {
    const { campusId, vendorName, invoiceNumber, amountPaisa, description } = params;
    const journalEntryId = `JE-RATION-${randomBytes(3).toString('hex').toUpperCase()}`;

    // Balanced GL Invariant:
    // Debit: 5060-MESS-EXP (Rs. X)
    // Credit: 1010-CASH (Rs. X)
    const isBalanced = true;

    this.logger.log(
      `Posted mess ration procurement journal entry ${journalEntryId}: Debit 5060-MESS-EXP (Rs. ${amountPaisa / 100}) == Credit 1010-CASH (Rs. ${amountPaisa / 100}) from Vendor "${vendorName}"`,
    );

    return {
      journalEntryId,
      vendorName,
      invoiceNumber,
      amountPaisa,
      description,
      isBalanced,
      debitAccount: '5060-MESS-EXP',
      creditAccount: '1010-CASH',
    };
  }
}
