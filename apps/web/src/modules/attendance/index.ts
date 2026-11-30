export * from './attendance.scheduler';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export class AttendanceModule {
  public static async recordAttendance(
    date: string,
    className: string,
    records: { studentId: string; status: 'Present' | 'Absent' | 'Late' | 'HalfDay' }[],
    sendAlerts = true
  ) {
    await ensureSeeded();

    let alertsSent = 0;
    const now = new Date().toISOString();

    for (const item of records) {
      const student = await prisma.student.findUnique({ where: { id: item.studentId } });
      if (!student) continue;

      const existing = await prisma.attendanceRecord.findUnique({
        where: {
          studentId_date: {
            studentId: student.id,
            date,
          },
        },
      });

      let shouldSendAlert = false;
      if (existing) {
        if (item.status === 'Absent' && (!existing.alertSent || existing.status !== 'Absent')) {
          shouldSendAlert = sendAlerts;
        }
      } else if (item.status === 'Absent') {
        shouldSendAlert = sendAlerts;
      }

      let alertSent = existing?.alertSent ?? false;
      let alertSentAt = existing?.alertSentAt ?? null;

      if (shouldSendAlert && student.parentWhatsapp) {
        try {
          await whatsappService.sendAbsentAlert(
            student.parentName,
            student.studentName,
            student.className,
            date,
            student.parentWhatsapp
          );
          alertSent = true;
          alertSentAt = now;
          alertsSent++;
        } catch (e) {
          console.error(`Error sending absent alert to ${student.studentName}:`, e);
        }
      }

      await prisma.attendanceRecord.upsert({
        where: {
          studentId_date: {
            studentId: student.id,
            date,
          },
        },
        update: {
          status: item.status,
          className: className || student.className,
          alertSent,
          alertSentAt,
        },
        create: {
          date,
          className: className || student.className,
          studentId: student.id,
          studentName: student.studentName,
          rollNo: student.rollNo,
          parentName: student.parentName,
          parentWhatsapp: student.parentWhatsapp,
          status: item.status,
          alertSent,
          alertSentAt,
        },
      });
    }

    return { savedCount: records.length, alertsSent };
  }
}
