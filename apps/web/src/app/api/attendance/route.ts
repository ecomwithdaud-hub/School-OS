import { NextRequest, NextResponse } from 'next/server';
import { dbManager, AttendanceRecord } from '@/lib/db';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const className = searchParams.get('class') || '5-A';
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const isHistory = searchParams.get('history') === 'true';

    const db = dbManager.getDb();
    const studentsInClass = db.students.filter((s) => s.class === className);

    if (isHistory) {
      // Calculate attendance statistics per student
      const classRecords = db.attendance.filter((a) => a.class === className);
      const uniqueDates = Array.from(new Set(classRecords.map((a) => a.date))).sort();

      const studentStats = studentsInClass.map((student) => {
        const studentRecords = classRecords.filter((a) => a.studentId === student.id);
        const presentCount = studentRecords.filter((a) => a.status === 'Present').length;
        const absentCount = studentRecords.filter((a) => a.status === 'Absent').length;
        const total = presentCount + absentCount;
        const percentage = total > 0 ? Math.round((presentCount / total) * 100 * 10) / 10 : 100;

        return {
          studentId: student.id,
          studentName: student.studentName,
          rollNo: student.rollNo,
          parentName: student.parentName,
          parentWhatsapp: student.parentWhatsapp,
          totalDays: total,
          presentDays: presentCount,
          absentDays: absentCount,
          percentage,
        };
      });

      return NextResponse.json({
        success: true,
        class: className,
        totalDatesRecorded: uniqueDates.length,
        dates: uniqueDates,
        studentStats,
        recentRecords: classRecords.slice(-50),
      });
    }

    // Daily roster view for the selected date
    const dateRecords = db.attendance.filter(
      (a) => a.class === className && a.date === date
    );

    const roster = studentsInClass.map((student) => {
      const existing = dateRecords.find((r) => r.studentId === student.id);
      return {
        studentId: student.id,
        studentName: student.studentName,
        rollNo: student.rollNo,
        class: student.class,
        parentName: student.parentName,
        parentWhatsapp: student.parentWhatsapp,
        status: existing ? existing.status : 'Present', // Default to Present
        alertSent: existing ? existing.alertSent : false,
        alertSentAt: existing?.alertSentAt,
      };
    });

    const presentCount = roster.filter((r) => r.status === 'Present').length;
    const absentCount = roster.filter((r) => r.status === 'Absent').length;

    return NextResponse.json({
      success: true,
      class: className,
      date,
      totalStudents: studentsInClass.length,
      presentCount,
      absentCount,
      roster,
    });
  } catch (error: any) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch attendance' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { date, class: className, records, sendAlerts = true } = body;

    if (!date || !records || !Array.isArray(records)) {
      return NextResponse.json(
        { success: false, error: 'Invalid attendance submission. "date" and "records" array are required.' },
        { status: 400 }
      );
    }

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

        // If previously not absent or alert not sent yet, and now marked absent
        if (item.status === 'Absent' && (!record.alertSent || oldStatus === 'Present')) {
          shouldSendAlert = sendAlerts;
        }
      } else {
        record = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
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

      // Trigger instant WhatsApp absent alert if student is absent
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
        } catch (err) {
          console.error(`Failed to send absent alert to ${student.studentName}:`, err);
        }
      }
    }

    dbManager.saveDb(db);

    return NextResponse.json({
      success: true,
      message: `Attendance for ${date} saved successfully. ${alertsSent} WhatsApp absent alert(s) dispatched.`,
      savedRecords: records.length,
      alertsSent,
    });
  } catch (error: any) {
    console.error('Error saving attendance:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save attendance' },
      { status: 500 }
    );
  }
}
