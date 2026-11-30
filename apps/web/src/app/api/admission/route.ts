import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { AdmissionModule } from '@/modules/admission';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const status = searchParams.get('status') || 'ALL';
    const classFilter = searchParams.get('class') || 'ALL';

    let apps = await prisma.admissionApplication.findMany({
      orderBy: { createdAt: 'desc' },
    });

    if (status !== 'ALL') {
      apps = apps.filter((a) => a.status.toLowerCase() === status.toLowerCase());
    }
    if (classFilter !== 'ALL') {
      apps = apps.filter((a) => a.classApplying.toLowerCase() === classFilter.toLowerCase());
    }
    if (search) {
      apps = apps.filter(
        (a) =>
          a.studentName.toLowerCase().includes(search) ||
          a.applicationNumber.toLowerCase().includes(search) ||
          a.parentName.toLowerCase().includes(search) ||
          a.parentWhatsapp.includes(search)
      );
    }

    return NextResponse.json({
      success: true,
      data: apps,
      total: apps.length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      studentName,
      dateOfBirth,
      gender,
      classApplying,
      parentName,
      parentWhatsapp,
      address,
      previousSchool,
    } = body;

    if (!studentName || !dateOfBirth || !gender || !classApplying || !parentName || !parentWhatsapp || !address) {
      return NextResponse.json(
        { success: false, error: 'Please fill in all mandatory fields.' },
        { status: 400 }
      );
    }

    const result = await AdmissionModule.submitApplication({
      studentName,
      dateOfBirth,
      gender,
      classApplying,
      parentName,
      parentWhatsapp,
      address,
      previousSchool,
    });

    return NextResponse.json({
      success: true,
      message: `Application submitted! Application No: ${result.application.applicationNumber}`,
      data: result.application,
      whatsappStatus: result.whatsappRes.status,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !['Approved', 'Rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid application id and status (Approved/Rejected) are required.' },
        { status: 400 }
      );
    }

    const result = await AdmissionModule.updateStatus(id, status);

    return NextResponse.json({
      success: true,
      data: result.application,
      enrolledStudent: result.enrolledStudent,
      whatsappStatus: result.whatsappRes?.status,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
