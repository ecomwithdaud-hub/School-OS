import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const className = searchParams.get('class');
    const search = searchParams.get('search')?.toLowerCase() || '';

    const where: any = {};
    if (className && className !== 'ALL') {
      where.className = className;
    }

    let students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    if (search) {
      students = students.filter(
        (s) =>
          s.studentName.toLowerCase().includes(search) ||
          s.admissionNo.toLowerCase().includes(search) ||
          s.rollNo.toLowerCase().includes(search) ||
          s.parentName.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ success: true, data: students });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load students' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const {
      studentName,
      className,
      section = 'A',
      gender = 'Male',
      dateOfBirth,
      parentName,
      parentWhatsapp,
      address = '',
      rollNo,
    } = body;

    if (!studentName || !className || !parentName || !parentWhatsapp) {
      return NextResponse.json(
        { success: false, error: 'studentName, className, parentName, and parentWhatsapp are required' },
        { status: 400 }
      );
    }

    const totalCount = await prisma.student.count();
    // Next admission number comes from the highest existing one, not the row
    // count, so deleting a student can never reuse a number and violate the
    // unique constraint.
    const existingNos = await prisma.student.findMany({
      where: { admissionNo: { startsWith: 'GVS-ADM-' } },
      select: { admissionNo: true },
    });
    let maxAdm = 0;
    for (const row of existingNos) {
      const n = Number(row.admissionNo.slice('GVS-ADM-'.length));
      if (!Number.isNaN(n)) maxAdm = Math.max(maxAdm, n);
    }
    const admissionNo = body.admissionNo || `GVS-ADM-${String(maxAdm + 1).padStart(3, '0')}`;
    const generatedRollNo = rollNo || String(100 + totalCount + 1);

    const student = await prisma.student.create({
      data: {
        admissionNo,
        rollNo: generatedRollNo,
        studentName,
        className,
        section,
        gender,
        dateOfBirth: dateOfBirth || '2016-01-01',
        parentName,
        parentWhatsapp,
        address,
        status: 'Active',
      },
    });

    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create student' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Student id is required' }, { status: 400 });
    }
    await prisma.student.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete student' },
      { status: 500 }
    );
  }
}
