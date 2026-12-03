import { prisma, ensureSeeded } from '@/lib/prisma';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export interface SubmitAdmissionInput {
  studentName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  classApplying: string;
  parentName: string;
  parentWhatsapp: string;
  address: string;
  previousSchool?: string;
}

export class AdmissionModule {
  public static async submitApplication(input: SubmitAdmissionInput) {
    await ensureSeeded();

    // Next number comes from the highest existing application number, not
    // the row count, so deleting an application can never reuse a number
    // and violate the unique constraint.
    const existingApps = await prisma.admissionApplication.findMany({
      select: { applicationNumber: true },
    });
    let maxApp = 146;
    for (const row of existingApps) {
      const m = row.applicationNumber.match(/GVS-(\d+)$/);
      if (m) maxApp = Math.max(maxApp, parseInt(m[1], 10));
    }
    const appNumber = `GVS-${String(maxApp + 1).padStart(4, '0')}`;

    const application = await prisma.admissionApplication.create({
      data: {
        applicationNumber: appNumber,
        studentName: input.studentName.trim(),
        dateOfBirth: input.dateOfBirth,
        gender: input.gender,
        classApplying: input.classApplying,
        parentName: input.parentName.trim(),
        parentWhatsapp: input.parentWhatsapp.trim(),
        address: input.address.trim(),
        previousSchool: input.previousSchool?.trim() || null,
        status: 'Pending',
      },
    });

    const whatsappRes = await whatsappService.sendAdmissionConfirmation(
      application.parentName,
      application.studentName,
      application.classApplying,
      application.applicationNumber,
      application.parentWhatsapp
    );

    return { application, whatsappRes };
  }

  public static async updateStatus(applicationId: string, status: 'Approved' | 'Rejected') {
    await ensureSeeded();

    const app = await prisma.admissionApplication.findUnique({ where: { id: applicationId } });
    if (!app) throw new Error('Application not found');

    let enrolledStudent: any = undefined;
    let whatsappRes: any = undefined;

    if (status === 'Approved') {
      const classStudents = await prisma.student.findMany({
        where: { className: app.classApplying },
      });
      const existingRolls = classStudents
        .map((s) => Number(s.rollNo))
        .filter((n) => !isNaN(n));
      const nextRoll = existingRolls.length > 0 ? Math.max(...existingRolls) + 1 : 101;

      enrolledStudent = await prisma.student.create({
        data: {
          admissionNo: app.applicationNumber,
          rollNo: String(nextRoll),
          studentName: app.studentName,
          className: app.classApplying,
          section: 'A',
          gender: app.gender,
          dateOfBirth: app.dateOfBirth,
          parentName: app.parentName,
          parentWhatsapp: app.parentWhatsapp,
          address: app.address,
          status: 'Active',
        },
      });

      whatsappRes = await whatsappService.sendAdmissionApproved(
        app.parentName,
        app.studentName,
        app.classApplying,
        enrolledStudent.rollNo,
        app.parentWhatsapp
      );
    }

    const updatedApp = await prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        status,
        studentId: enrolledStudent?.id ?? app.studentId,
      },
    });

    return { application: updatedApp, enrolledStudent, whatsappRes };
  }
}
