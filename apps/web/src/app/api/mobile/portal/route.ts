import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const rollNo = searchParams.get('rollNo');
    const studentId = searchParams.get('studentId');

    const allStudents = await prisma.student.findMany({
      orderBy: { createdAt: 'asc' },
    });

    const student =
      (studentId && allStudents.find((s) => s.id === studentId)) ||
      (rollNo && allStudents.find((s) => s.rollNo === rollNo)) ||
      allStudents.find((s) => s.studentName.toLowerCase().includes('kainat')) ||
      allStudents[0] ||
      null;

    if (!student) {
      return NextResponse.json({ success: false, error: 'No students found' }, { status: 404 });
    }

    const [attendance, invoices, results, notices, diary, leaves] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: { studentId: student.id },
        orderBy: { date: 'desc' },
      }),
      prisma.feeInvoice.findMany({
        where: { studentId: student.id },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.studentResult.findMany({
        where: { rollNo: student.rollNo, published: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notice.findMany({
        where: {
          OR: [{ audienceType: 'ALL' }, { targetClass: student.className }],
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.diaryEntry.findMany({
        where: { className: student.className },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.leaveApplication.findMany({
        where: { studentId: student.id },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const presentDays = attendance.filter((a) => a.status === 'Present').length;
    const absentDays = attendance.filter((a) => a.status === 'Absent').length;
    const totalDays = attendance.length;
    const attendancePct = totalDays > 0 ? Math.round((presentDays / totalDays) * 1000) / 10 : 100;

    return NextResponse.json({
      success: true,
      student,
      allStudents: allStudents.map((s) => ({
        id: s.id,
        rollNo: s.rollNo,
        studentName: s.studentName,
        className: s.className,
        admissionNo: s.admissionNo,
      })),
      attendance: {
        presentDays,
        absentDays,
        totalDays,
        percentage: attendancePct,
        records: attendance,
      },
      invoices,
      results: results.map((r) => ({
        ...r,
        subjects: JSON.parse(r.subjectsJson),
      })),
      notices,
      diary,
      leaves,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load mobile portal' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    if (body.action === 'SUBMIT_LEAVE') {
      const { studentId, days, reason } = body;
      if (!studentId || !reason) {
        return NextResponse.json({ success: false, error: 'studentId and reason required' }, { status: 400 });
      }
      const student = await prisma.student.findUnique({ where: { id: studentId } });
      if (!student) {
        return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 });
      }
      const leave = await prisma.leaveApplication.create({
        data: {
          studentId: student.id,
          studentName: student.studentName,
          className: student.className,
          days: Number(days) || 1,
          reason,
          status: 'Pending',
        },
      });
      return NextResponse.json({ success: true, data: leave }, { status: 201 });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Mobile portal error' },
      { status: 500 }
    );
  }
}
