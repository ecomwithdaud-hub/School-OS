import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  PtmSessionStatus,
  PtmSlotStatus,
  PtmAcademicTerm,
  PtmRating,
  SiblingPtmCoordinateResultDto,
} from '@school-os/shared-types';
import { CreatePtmSessionDto } from './dto/create-ptm-session.dto';
import { GenerateTeacherSlotsDto } from './dto/generate-teacher-slots.dto';
import { BookPtmSlotDto } from './dto/book-ptm-slot.dto';
import { RecordPtmFeedbackDto } from './dto/record-ptm-feedback.dto';
import { SiblingPtmCoordinateRequestDto } from './dto/sibling-coordinate.dto';

@Injectable()
export class PtmService {
  private readonly logger = new Logger(PtmService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper: Convert HH:mm to minutes from midnight
   */
  private timeToMinutes(timeStr: string): number {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  /**
   * Helper: Convert minutes from midnight to HH:mm
   */
  private minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  /**
   * 1. Create a new PTM Session (Term 1, Midterm, Final, etc.)
   */
  async createSession(dto: CreatePtmSessionDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const startMin = this.timeToMinutes(dto.startTime);
    const endMin = this.timeToMinutes(dto.endTime);
    if (startMin >= endMin) {
      throw new BadRequestException('Session startTime must be earlier than endTime.');
    }

    const session = await this.prisma.ptmSession.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        title: dto.title,
        term: dto.term as any,
        academicYear: dto.academicYear,
        ptmDate: new Date(dto.ptmDate),
        startTime: dto.startTime,
        endTime: dto.endTime,
        slotDurationMinutes: dto.slotDurationMinutes || 15,
        status: PtmSessionStatus.PUBLISHED as any,
      },
    });

    this.logger.log(
      `Created PTM Session: "${session.title}" (${session.academicYear}) on ${dto.ptmDate} [${dto.startTime} - ${dto.endTime}]`,
    );

    return session;
  }

  /**
   * 2. List PTM Sessions
   */
  async getSessions(
    campusId: string,
    query?: { academicYear?: string; status?: PtmSessionStatus },
  ) {
    const where: any = { campusId };
    if (query?.academicYear) {
      where.academicYear = query.academicYear;
    }
    if (query?.status) {
      where.status = query.status;
    }

    return this.prisma.ptmSession.findMany({
      where,
      orderBy: { ptmDate: 'desc' },
      include: {
        _count: {
          select: { slots: true },
        },
      },
    });
  }

  /**
   * 3. Get single session by ID
   */
  async getSessionById(campusId: string, id: string) {
    const session = await this.prisma.ptmSession.findFirst({
      where: { id, campusId },
      include: {
        slots: {
          orderBy: { startTime: 'asc' },
        },
      },
    });

    if (!session) {
      throw new NotFoundException(`PTM Session with ID ${id} not found.`);
    }

    return session;
  }

  /**
   * 4. Generate Teacher Meeting Slots for a Session (e.g. 9:00 AM to 1:00 PM, 15-min intervals)
   */
  async generateTeacherSlots(dto: GenerateTeacherSlotsDto) {
    const session = await this.prisma.ptmSession.findFirst({
      where: { id: dto.sessionId, campusId: dto.campusId },
    });
    if (!session) {
      throw new NotFoundException(`PTM Session with ID ${dto.sessionId} not found.`);
    }

    const startMin = this.timeToMinutes(session.startTime);
    const endMin = this.timeToMinutes(session.endTime);
    const duration = session.slotDurationMinutes || 15;

    const slotsToCreate: any[] = [];
    let currentMin = startMin;

    while (currentMin + duration <= endMin) {
      const slotStart = this.minutesToTime(currentMin);
      const slotEnd = this.minutesToTime(currentMin + duration);
      const slotLabel = `${slotStart} - ${slotEnd}`;

      // Check if slot already exists for this teacher in this session
      const existing = await this.prisma.ptmSlot.findFirst({
        where: {
          sessionId: dto.sessionId,
          teacherId: dto.teacherId,
          startTime: slotStart,
        },
      });

      if (!existing) {
        slotsToCreate.push({
          schoolId: session.schoolId,
          campusId: session.campusId,
          sessionId: dto.sessionId,
          teacherId: dto.teacherId,
          teacherName: dto.teacherName,
          subject: dto.subject,
          startTime: slotStart,
          endTime: slotEnd,
          slotLabel,
          status: PtmSlotStatus.AVAILABLE,
        });
      }

      currentMin += duration;
    }

    if (slotsToCreate.length > 0) {
      await this.prisma.ptmSlot.createMany({
        data: slotsToCreate,
      });
    }

    this.logger.log(
      `Generated ${slotsToCreate.length} PTM meeting slots for Teacher "${dto.teacherName}" (${dto.subject}) in Session ${session.title}`,
    );

    return {
      sessionId: dto.sessionId,
      teacherId: dto.teacherId,
      teacherName: dto.teacherName,
      slotsGenerated: slotsToCreate.length,
    };
  }

  /**
   * 5. Query meeting slots with status / teacher / session filters
   */
  async getSlots(
    campusId: string,
    query?: {
      sessionId?: string;
      teacherId?: string;
      status?: PtmSlotStatus;
      parentId?: string;
      studentId?: string;
    },
  ) {
    const where: any = { campusId };

    if (query?.sessionId) {
      where.sessionId = query.sessionId;
    }
    if (query?.teacherId) {
      where.teacherId = query.teacherId;
    }
    if (query?.status) {
      where.status = query.status;
    }
    if (query?.parentId) {
      where.parentId = query.parentId;
    }
    if (query?.studentId) {
      where.studentId = query.studentId;
    }

    return this.prisma.ptmSlot.findMany({
      where,
      orderBy: [{ teacherName: 'asc' }, { startTime: 'asc' }],
      include: {
        feedback: true,
      },
    });
  }

  /**
   * 6. Book PTM Slot with Zero-Parent-Collision Invariant
   */
  async bookSlot(dto: BookPtmSlotDto) {
    const slot = await this.prisma.ptmSlot.findFirst({
      where: { id: dto.slotId, campusId: dto.campusId },
    });
    if (!slot) {
      throw new NotFoundException(`PTM Slot with ID ${dto.slotId} not found.`);
    }

    if (slot.status !== PtmSlotStatus.AVAILABLE) {
      throw new ConflictException(
        `Time slot (${slot.slotLabel}) with ${slot.teacherName} is no longer available (Status: ${slot.status}).`,
      );
    }

    // Zero Parent Collision Invariant:
    // A parent CANNOT book two appointments at the exact same start time in this session for different children!
    const overlappingParentBooking = await this.prisma.ptmSlot.findFirst({
      where: {
        sessionId: slot.sessionId,
        parentId: dto.parentId,
        startTime: slot.startTime,
        status: PtmSlotStatus.BOOKED,
      },
    });

    if (overlappingParentBooking) {
      throw new ConflictException(
        `Booking collision: Parent already has an appointment booked at ${slot.startTime} with ${overlappingParentBooking.teacherName} for student ${overlappingParentBooking.studentName}.`,
      );
    }

    const updated = await this.prisma.ptmSlot.update({
      where: { id: dto.slotId },
      data: {
        status: PtmSlotStatus.BOOKED,
        parentId: dto.parentId,
        parentName: dto.parentName,
        studentId: dto.studentId,
        studentName: dto.studentName,
        bookedAt: new Date(),
        meetingNotes: dto.meetingNotes || null,
      },
    });

    this.logger.log(
      `Booked PTM Slot: ${updated.slotLabel} with ${updated.teacherName} for Parent "${dto.parentName}" (Student: "${dto.studentName}")`,
    );

    return updated;
  }

  /**
   * 7. Cancel booked slot
   */
  async cancelBooking(campusId: string, slotId: string) {
    const slot = await this.prisma.ptmSlot.findFirst({
      where: { id: slotId, campusId },
    });
    if (!slot) {
      throw new NotFoundException(`PTM Slot with ID ${slotId} not found.`);
    }

    if (slot.status !== PtmSlotStatus.BOOKED) {
      throw new BadRequestException('Only booked slots can be cancelled.');
    }

    const updated = await this.prisma.ptmSlot.update({
      where: { id: slotId },
      data: {
        status: PtmSlotStatus.AVAILABLE,
        parentId: null,
        parentName: null,
        studentId: null,
        studentName: null,
        bookedAt: null,
        meetingNotes: null,
      },
    });

    this.logger.log(
      `Cancelled PTM booking for slot ${updated.slotLabel} with ${updated.teacherName}`,
    );

    return updated;
  }

  /**
   * 8. Multi-Child Sibling PTM Coordinator:
   * Finds sequential, non-overlapping back-to-back available slots for parents with multiple children.
   */
  async coordinateSiblingSlots(
    dto: SiblingPtmCoordinateRequestDto,
  ): Promise<SiblingPtmCoordinateResultDto> {
    const session = await this.prisma.ptmSession.findFirst({
      where: { id: dto.sessionId, campusId: dto.campusId },
    });
    if (!session) {
      throw new NotFoundException(`PTM Session with ID ${dto.sessionId} not found.`);
    }

    if (dto.children.length === 0) {
      throw new BadRequestException('At least one child-teacher pair must be specified.');
    }

    // Fetch available slots for each child's requested teacher
    const childTeacherSlots: Array<{
      studentId: string;
      studentName: string;
      teacherId: string;
      slots: any[];
    }> = [];

    for (const child of dto.children) {
      const slots = await this.prisma.ptmSlot.findMany({
        where: {
          sessionId: dto.sessionId,
          teacherId: child.teacherId,
          status: PtmSlotStatus.AVAILABLE,
        },
        orderBy: { startTime: 'asc' },
      });

      if (slots.length === 0) {
        return {
          parentId: dto.parentId,
          isCoordinateSuccessful: false,
          suggestedSchedule: [],
          message: `No available slots remaining for Teacher ID ${child.teacherId}.`,
        };
      }

      childTeacherSlots.push({
        ...child,
        slots,
      });
    }

    // Find non-overlapping sequence
    const chosenSchedule: Array<{
      studentId: string;
      studentName: string;
      teacherId: string;
      teacherName: string;
      slotId: string;
      slotLabel: string;
      startTime: string;
      endTime: string;
    }> = [];

    let currentEarliestEndMin = 0;

    for (const item of childTeacherSlots) {
      // Find the first slot whose startTime >= currentEarliestEndMin
      const viableSlot = item.slots.find(
        (s) => this.timeToMinutes(s.startTime) >= currentEarliestEndMin,
      );

      if (!viableSlot) {
        return {
          parentId: dto.parentId,
          isCoordinateSuccessful: false,
          suggestedSchedule: [],
          message: `Could not find a conflict-free sequential slot for student ${item.studentName}.`,
        };
      }

      chosenSchedule.push({
        studentId: item.studentId,
        studentName: item.studentName,
        teacherId: item.teacherId,
        teacherName: viableSlot.teacherName,
        slotId: viableSlot.id,
        slotLabel: viableSlot.slotLabel,
        startTime: viableSlot.startTime,
        endTime: viableSlot.endTime,
      });

      currentEarliestEndMin = this.timeToMinutes(viableSlot.endTime);
    }

    return {
      parentId: dto.parentId,
      isCoordinateSuccessful: true,
      suggestedSchedule: chosenSchedule,
      message: 'Optimal sequential back-to-back appointment times coordinated successfully!',
    };
  }

  /**
   * 9. Record Teacher Confidential Meeting Feedback & Academic Action Plan
   */
  async recordFeedback(dto: RecordPtmFeedbackDto) {
    const slot = await this.prisma.ptmSlot.findFirst({
      where: { id: dto.slotId, campusId: dto.campusId },
      include: { session: true },
    });
    if (!slot) {
      throw new NotFoundException(`PTM Slot with ID ${dto.slotId} not found.`);
    }

    const existingFeedback = await this.prisma.ptmFeedback.findUnique({
      where: { slotId: dto.slotId },
    });
    if (existingFeedback) {
      throw new ConflictException('Feedback has already been recorded for this PTM meeting.');
    }

    const feedback = await this.prisma.ptmFeedback.create({
      data: {
        schoolId: slot.schoolId,
        campusId: dto.campusId,
        slotId: dto.slotId,
        studentId: dto.studentId,
        studentName: slot.studentName || 'Student',
        teacherId: dto.teacherId,
        teacherName: slot.teacherName,
        academicRating: dto.academicRating as any,
        conductRating: dto.conductRating as any,
        homeworkConsistency: dto.homeworkConsistency as any,
        strengthsNotes: dto.strengthsNotes,
        areasOfImprovement: dto.areasOfImprovement,
        actionPlanNotes: dto.actionPlanNotes,
        followUpRequired: dto.followUpRequired || false,
      },
    });

    // Mark slot as completed
    await this.prisma.ptmSlot.update({
      where: { id: dto.slotId },
      data: { status: PtmSlotStatus.COMPLETED },
    });

    this.logger.log(
      `Recorded PTM feedback for Student "${feedback.studentName}" by Teacher "${slot.teacherName}" (Academic: ${dto.academicRating}, Follow-up: ${dto.followUpRequired})`,
    );

    return feedback;
  }

  /**
   * 10. Get all PTM Feedback records for a student across academic terms
   */
  async getFeedbackForStudent(campusId: string, studentId: string) {
    return this.prisma.ptmFeedback.findMany({
      where: { campusId, studentId },
      orderBy: { createdAt: 'desc' },
      include: {
        slot: {
          select: {
            subject: true,
            slotLabel: true,
            session: {
              select: {
                title: true,
                term: true,
                ptmDate: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * 11. PTM Session Overview & Attendance Metrics
   */
  async getPtmSummary(campusId: string, sessionId: string) {
    const session = await this.prisma.ptmSession.findFirst({
      where: { id: sessionId, campusId },
    });
    if (!session) {
      throw new NotFoundException(`PTM Session with ID ${sessionId} not found.`);
    }

    const slots = await this.prisma.ptmSlot.findMany({
      where: { sessionId, campusId },
    });

    const totalSlots = slots.length;
    const availableSlots = slots.filter((s) => s.status === PtmSlotStatus.AVAILABLE).length;
    const bookedSlots = slots.filter((s) => s.status === PtmSlotStatus.BOOKED).length;
    const completedSlots = slots.filter((s) => s.status === PtmSlotStatus.COMPLETED).length;

    const feedbacks = await this.prisma.ptmFeedback.findMany({
      where: {
        campusId,
        slotId: { in: slots.map((s) => s.id) },
      },
    });

    const followUpRequiredCount = feedbacks.filter((f) => f.followUpRequired).length;

    return {
      sessionId,
      sessionTitle: session.title,
      term: session.term,
      ptmDate: session.ptmDate,
      totalSlots,
      availableSlots,
      bookedSlots,
      completedSlots,
      bookingRatePercentage: totalSlots > 0 ? Math.round(((totalSlots - availableSlots) / totalSlots) * 100) : 0,
      totalFeedbacksRecorded: feedbacks.length,
      followUpRequiredCount,
    };
  }
}
