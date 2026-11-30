import { prisma, ensureSeeded } from '@/lib/prisma';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export interface SchedulerResult {
  dateChecked: string;
  totalAbsentFound: number;
  alertsSent: number;
  alertsFailed: number;
  details: { studentName: string; parentPhone: string; status: string }[];
}

export async function checkAttendanceAndSendAlerts(targetDate?: string): Promise<SchedulerResult> {
  await ensureSeeded();
  const dateStr = targetDate || new Date().toISOString().split('T')[0];

  const unalertedAbsents = await prisma.attendanceRecord.findMany({
    where: {
      date: dateStr,
      status: 'Absent',
      alertSent: false,
    },
  });

  let alertsSent = 0;
  let alertsFailed = 0;
  const details: { studentName: string; parentPhone: string; status: string }[] = [];

  for (const record of unalertedAbsents) {
    if (!record.parentWhatsapp) {
      alertsFailed++;
      details.push({
        studentName: record.studentName,
        parentPhone: 'N/A',
        status: 'FAILED (No WhatsApp Number)',
      });
      continue;
    }

    try {
      const res = await whatsappService.sendAbsentAlert(
        record.parentName,
        record.studentName,
        record.className,
        record.date,
        record.parentWhatsapp
      );

      if (res.success) {
        await prisma.attendanceRecord.update({
          where: { id: record.id },
          data: {
            alertSent: true,
            alertSentAt: new Date().toISOString(),
          },
        });
        alertsSent++;
        details.push({
          studentName: record.studentName,
          parentPhone: record.parentWhatsapp,
          status: res.status,
        });
      } else {
        alertsFailed++;
        details.push({
          studentName: record.studentName,
          parentPhone: record.parentWhatsapp,
          status: `FAILED: ${res.error}`,
        });
      }
    } catch (err: any) {
      alertsFailed++;
      details.push({
        studentName: record.studentName,
        parentPhone: record.parentWhatsapp,
        status: `ERROR: ${err.message}`,
      });
    }
  }

  return {
    dateChecked: dateStr,
    totalAbsentFound: unalertedAbsents.length,
    alertsSent,
    alertsFailed,
    details,
  };
}
