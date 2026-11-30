export * from './attendance.scheduler';
import { dbManager, AttendanceRecord } from '@/lib/db';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export class AttendanceModule {
  public static async recordAttendance(
    date: string,
    className: string,
    records: { studentId: string; status: 'Present' | 'Absent' }[],
    sendAlerts = true
  ) {
    const db = dbManager.getDb();
    let alertsSent = 0;
    const now = new Date().toISOString();

    for (const item of records) {
      const student = db.students.find((s) => s.id === item.studentId);
      if (!student) continue;

      const existingIndex = db.attendance.findIndex(
        (a) => a.studentId === item.studentId && a.date === date
      );

      let record: AttendanceRecord;
      let shouldSendAlert = false;

      if (existingIndex >= 0) {
        record = db.attendance[existingIndex];
        const oldStatus = record.status;
        record.status = item.status;
        if (item.status === 'Absent' && (!record.alertSent || oldStatus === 'Present')) {
          shouldSendAlert = sendAlerts;
        }
      } else {
        record = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          date,
          class: className || student.class,
          studentId: student.id,
          studentName: student.studentName,
          rollNo: student.rollNo,
          parentName: student.parentName,
          parentWhatsapp: student.parentWhatsapp,
          status: item.status,
          alertSent: false,
          createdAt: now,
        };
        db.attendance.push(record);
        if (item.status === 'Absent') {
          shouldSendAlert = sendAlerts;
        }
      }

      if (shouldSendAlert && student.parentWhatsapp) {
        try {
          await whatsappService.sendAbsentAlert(
            student.parentName,
            student.studentName,
            student.class,
            date,
            student.parentWhatsapp
          );
          record.alertSent = true;
          record.alertSentAt = now;
          alertsSent++;
        } catch (e) {
          console.error(`Error sending absent alert to ${student.studentName}:`, e);
        }
      }
    }

    dbManager.saveDb(db);
    return { savedCount: records.length, alertsSent };
  }
}
