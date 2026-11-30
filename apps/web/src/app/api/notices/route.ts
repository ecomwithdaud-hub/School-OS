import { NextRequest, NextResponse } from 'next/server';
import { dbManager, BulkNotice } from '@/lib/db';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = dbManager.getDb();
    const classes = Array.from(new Set(db.students.map((s) => s.class)));

    return NextResponse.json({
      success: true,
      notices: db.notices || [],
      classes,
      totalStudents: db.students.length,
    });
  } catch (error: any) {
    console.error('Error fetching notices:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch notices' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, message, audience, targetClass, targetStudentIds } = body;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: 'Notice title and message content are required.' },
        { status: 400 }
      );
    }

    const db = dbManager.getDb();
    let targetStudents = [...db.students];

    if (audience === 'SPECIFIC_CLASS' && targetClass) {
      targetStudents = db.students.filter((s) => s.class === targetClass);
    } else if (audience === 'SPECIFIC_STUDENTS' && Array.isArray(targetStudentIds)) {
      targetStudents = db.students.filter((s) => targetStudentIds.includes(s.id));
    }

    if (targetStudents.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No recipients matched the selected audience filter.' },
        { status: 400 }
      );
    }

    // Deduplicate recipients by phone number so parents with multiple children don't get spammed twice
    const recipientMap = new Map<string, { parentName: string; phone: string; studentNames: string[] }>();

    for (const student of targetStudents) {
      if (student.parentWhatsapp) {
        const phone = student.parentWhatsapp;
        if (!recipientMap.has(phone)) {
          recipientMap.set(phone, {
            parentName: student.parentName,
            phone,
            studentNames: [student.studentName],
          });
        } else {
          recipientMap.get(phone)!.studentNames.push(student.studentName);
        }
      }
    }

    const recipients = Array.from(recipientMap.values());
    let sentCount = 0;
    let failedCount = 0;

    // Send WhatsApp messages in a rate-limited queue
    for (const recipient of recipients) {
      try {
        const res = await whatsappService.sendBroadcastNotice(
          recipient.phone,
          recipient.parentName,
          message
        );

        if (res.success) {
          sentCount++;
        } else {
          failedCount++;
        }

        // Small throttling delay (50ms) to prevent burst limits
        if (recipients.length > 5) {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      } catch (err) {
        console.error(`Failed to send broadcast to ${recipient.phone}:`, err);
        failedCount++;
      }
    }

    const noticeRecord: BulkNotice = {
      id: `not-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title,
      message,
      audience: audience || 'ALL_PARENTS',
      targetClass: audience === 'SPECIFIC_CLASS' ? targetClass : undefined,
      targetStudentIds: audience === 'SPECIFIC_STUDENTS' ? targetStudentIds : undefined,
      totalRecipients: recipients.length,
      sentCount,
      failedCount,
      status: failedCount === 0 ? 'Sent' : sentCount > 0 ? 'Partial' : 'Failed',
      createdAt: new Date().toISOString(),
    };

    db.notices = [noticeRecord, ...(db.notices || [])];
    dbManager.saveDb(db);

    return NextResponse.json({
      success: true,
      message: `Broadcast completed. Sent to ${sentCount} parents (${failedCount} failed).`,
      notice: noticeRecord,
    });
  } catch (error: any) {
    console.error('Error broadcasting notice:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to dispatch broadcast notice' },
      { status: 500 }
    );
  }
}
