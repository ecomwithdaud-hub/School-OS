import { dbManager, AdmissionApplication, StudentRecord } from '@/lib/db';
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
    const db = dbManager.getDb();
    const appNumber = dbManager.generateNextApplicationNumber();
    const now = new Date().toISOString();

    const application: AdmissionApplication = {
      id: `app-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      applicationNumber: appNumber,
      studentName: input.studentName.trim(),
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      classApplying: input.classApplying,
      parentName: input.parentName.trim(),
      parentWhatsapp: input.parentWhatsapp.trim(),
      address: input.address.trim(),
      previousSchool: input.previousSchool?.trim(),
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    db.applications = [application, ...(db.applications || [])];
    dbManager.saveDb(db);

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
    const db = dbManager.getDb();
    const app = db.applications.find((a) => a.id === applicationId);
    if (!app) throw new Error('Application not found');

    app.status = status;
    app.updatedAt = new Date().toISOString();

    let enrolledStudent: StudentRecord | undefined;
    let whatsappRes: any;

    if (status === 'Approved') {
      const existingRolls = db.students
        .filter((s) => s.class === app.classApplying)
        .map((s) => Number(s.rollNo))
        .filter((n) => !isNaN(n));
      const nextRoll = existingRolls.length > 0 ? Math.max(...existingRolls) + 1 : 101;

      enrolledStudent = {
        id: `stu-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        rollNo: String(nextRoll),
        studentName: app.studentName,
        class: app.classApplying,
        section: 'A',
        gender: app.gender,
        dateOfBirth: app.dateOfBirth,
        parentName: app.parentName,
        parentWhatsapp: app.parentWhatsapp,
        address: app.address,
        admissionNo: app.applicationNumber,
        createdAt: new Date().toISOString(),
      };

      db.students.push(enrolledStudent);

      whatsappRes = await whatsappService.sendAdmissionApproved(
        app.parentName,
        app.studentName,
        app.classApplying,
        enrolledStudent.rollNo,
        app.parentWhatsapp
      );
    }

    dbManager.saveDb(db);
    return { application: app, student: enrolledStudent, whatsappRes };
  }
}
