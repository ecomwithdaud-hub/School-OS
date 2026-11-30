import { dbManager } from '@/lib/db';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export interface AttendanceAlertRunResult {
  date: string;
  totalAbsentFound: number;
  alertsSent: number;
  errors: string[];
  details: {
    studentId: string;
    studentName: string;
    parentPhone: string;
    status: string;
  }[];
}

/**
 * Daily 10:00 AM Attendance Alert Scheduler
 * Finds any student marked 'Absent' for the target date who has not yet received an alert,
 * and sends an automated WhatsApp message to their parent.
 */
export async function checkAttendanceAndSendAlerts(
  targetDate?: string
): Promise<AttendanceAlertRunResult> {
  const db = dbManager.getDb();
  const dateStr = targetDate || new Date().toISOString().split('T')[0];
  const errors: string[] = [];
  const details: AttendanceAlertRunResult['details'] = [];
  let alertsSent = 0;

  // Find all attendance records for the target date marked Absent with !alertSent
  const absentRecords = db.attendance.filter(
    (rec) => rec.date === dateStr && rec.status === 'Absent' && !rec.alertSent
  );

  for (const record of absentRecords) {
    try {
      const student = db.students.find((s) => s.id === record.studentId);
      const parentName = student?.parentName || record.parentName || 'Parent';
      const studentName = student?.studentName || record.studentName;
      const className = student?.class || record.class;
      const parentPhone = student?.parentWhatsapp || record.parentWhatsapp;

      if (!parentPhone) {
        errors.push(`No WhatsApp phone number found for student ${studentName} (${record.studentId})`);
        continue;
      }

      const res = await whatsappService.sendAbsentAlert(
        parentName,
        studentName,
        className,
        dateStr,
        parentPhone
      );

      record.alertSent = true;
      record.alertSentAt = new Date().toISOString();
      alertsSent++;

      details.push({
        studentId: record.studentId,
        studentName,
        parentPhone,
        status: res.status,
      });
    } catch (err: any) {
      errors.push(`Failed sending absent alert to ${record.studentName}: ${err.message}`);
    }
  }

  if (alertsSent > 0) {
    dbManager.saveDb(db);
  }

  return {
    date: dateStr,
    totalAbsentFound: absentRecords.length,
    alertsSent,
    errors,
    details,
  };
}
