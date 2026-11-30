import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { AttendanceModule } from '@/modules/attendance';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const className = searchParams.get('class') || '5-A';
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const isHistory = searchParams.get('history') === 'true';

    const studentsInClass =
      className === 'ALL'
        ? await prisma.student.findMany({ orderBy: { rollNo: 'asc' } })
        : await prisma.student.findMany({
            where: { className },
            orderBy: { rollNo: 'asc' },
          });

    if (isHistory) {
      const classRecords =
        className === 'ALL'
          ? await prisma.attendanceRecord.findMany({ orderBy: { date: 'desc' } })
          : await prisma.attendanceRecord.findMany({
              where: { className },
              orderBy: { date: 'desc' },
            });

      const uniqueDates = Array.from(new Set(classRecords.map((a) => a.date))).sort();

      const studentStats = studentsInClass.map((student) => {
        const studentRecords = classRecords.filter((a) => a.studentId === student.id);
        const presentCount = studentRecords.filter((a) => a.status === 'Present').length;
        const absentCount = studentRecords.filter((a) => a.status === 'Absent').length;
        const total = studentRecords.length;
        const percentage = total > 0 ? Math.round((presentCount / total) * 100 * 10) / 10 : 100;

        return {
          studentId: student.id,
          studentName: student.studentName,
          rollNo: student.rollNo,
          className: student.className,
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
        recentRecords: classRecords.slice(0, 50),
      });
    }

    const dateRecords = await prisma.attendanceRecord.findMany({
      where: {
        date,
        ...(className !== 'ALL' ? { className } : {}),
      },
    });

    const roster = studentsInClass.map((student) => {
      const existing = dateRecords.find((r) => r.studentId === student.id);
      return {
        studentId: student.id,
        studentName: student.studentName,
        rollNo: student.rollNo,
        class: student.className,
        parentName: student.parentName,
        parentWhatsapp: student.parentWhatsapp,
        status: existing ? existing.status : 'Present',
        alertSent: existing ? existing.alertSent : false,
        alertSentAt: existing?.alertSentAt ?? undefined,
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
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch attendance' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      date = new Date().toISOString().split('T')[0],
      class: className = '5-A',
      records = [],
      sendImmediateAlerts = true,
    } = body;

    if (!Array.isArray(records) || records.length === 0) {
      return NextResponse.json({ success: false, error: 'Attendance records array is required' }, { status: 400 });
    }

    const res = await AttendanceModule.recordAttendance(date, className, records, sendImmediateAlerts);

    return NextResponse.json({
      success: true,
      message: `Attendance saved for ${res.savedCount} students. ${res.alertsSent} WhatsApp absent alert(s) dispatched.`,
      ...res,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save attendance' },
      { status: 500 }
    );
  }
}
