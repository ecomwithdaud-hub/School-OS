import { NextRequest, NextResponse } from 'next/server';
import { dbManager, AdmissionApplication, StudentRecord } from '../../../lib/db';
import { whatsappService } from '../../../services/whatsapp/whatsapp.service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const status = searchParams.get('status') || 'ALL';
    const classFilter = searchParams.get('class') || 'ALL';

    const db = dbManager.getDb();
    let apps = db.applications || [];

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

    // Sort newest first
    apps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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

    // Validation
    if (!studentName || !dateOfBirth || !gender || !classApplying || !parentName || !parentWhatsapp || !address) {
      return NextResponse.json(
        { success: false, error: 'Please fill in all mandatory fields.' },
        { status: 400 }
      );
    }

    const applicationNumber = dbManager.generateNextApplicationNumber();
    const now = new Date().toISOString();

    const newApplication: AdmissionApplication = {
      id: `app-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      applicationNumber,
      studentName: studentName.trim(),
      dateOfBirth,
      gender,
      classApplying,
      parentName: parentName.trim(),
      parentWhatsapp: parentWhatsapp.trim(),
      address: address.trim(),
      previousSchool: previousSchool?.trim() || 'N/A',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    const db = dbManager.getDb();
    db.applications = [newApplication, ...(db.applications || [])];
    dbManager.saveDb(db);

    // Instant Automated WhatsApp Confirmation to Parent
    const whatsappResult = await whatsappService.sendAdmissionConfirmation(
      newApplication.parentName,
      newApplication.studentName,
      newApplication.classApplying,
      newApplication.applicationNumber,
      newApplication.parentWhatsapp
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Admission form submitted successfully!',
        data: newApplication,
        whatsappNotification: whatsappResult,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action } = body; // action: 'APPROVE' | 'REJECT'

    if (!id || !['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json({ success: false, error: 'Invalid parameters.' }, { status: 400 });
    }

    const db = dbManager.getDb();
    const appIndex = db.applications.findIndex((a) => a.id === id);

    if (appIndex === -1) {
      return NextResponse.json({ success: false, error: 'Application not found.' }, { status: 404 });
    }

    const app = db.applications[appIndex];
    const now = new Date().toISOString();

    if (action === 'APPROVE') {
      app.status = 'Approved';
      app.updatedAt = now;

      // Auto-convert to a Student Record in the School SIS
      const existingRollNumbers = db.students
        .filter((s) => s.class === app.classApplying)
        .map((s) => parseInt(s.rollNo, 10))
        .filter((n) => !isNaN(n));
      const nextRollNo = existingRollNumbers.length > 0 ? Math.max(...existingRollNumbers) + 1 : 106;

      const newStudent: StudentRecord = {
        id: `stu-${Date.now()}`,
        rollNo: String(nextRollNo),
        studentName: app.studentName,
        class: app.classApplying,
        section: 'A',
        gender: app.gender,
        dateOfBirth: app.dateOfBirth,
        parentName: app.parentName,
        parentWhatsapp: app.parentWhatsapp,
        address: app.address,
        admissionNo: app.applicationNumber,
        createdAt: now,
      };

      db.students.push(newStudent);
      dbManager.saveDb(db);

      // Automated WhatsApp "Admission Confirmed" Message
      const whatsappResult = await whatsappService.sendAdmissionApproved(
        app.parentName,
        app.studentName,
        app.classApplying,
        newStudent.rollNo,
        app.parentWhatsapp
      );

      return NextResponse.json({
        success: true,
        message: `Application ${app.applicationNumber} approved! Student record created with Roll No #${newStudent.rollNo}.`,
        data: { application: app, student: newStudent, whatsappNotification: whatsappResult },
      });
    } else {
      app.status = 'Rejected';
      app.updatedAt = now;
      dbManager.saveDb(db);

      return NextResponse.json({
        success: true,
        message: `Application ${app.applicationNumber} marked as Rejected.`,
        data: { application: app },
      });
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
