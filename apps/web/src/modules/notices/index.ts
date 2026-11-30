import { dbManager, BulkNotice } from '@/lib/db';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export interface BroadcastNoticeInput {
  title: string;
  message: string;
  audience: 'ALL_PARENTS' | 'SPECIFIC_CLASS' | 'SPECIFIC_STUDENTS';
  targetClass?: string;
  targetStudentIds?: string[];
}

export class NoticesModule {
  public static async broadcastNotice(input: BroadcastNoticeInput) {
    const db = dbManager.getDb();
    let targetStudents = [...db.students];

    if (input.audience === 'SPECIFIC_CLASS' && input.targetClass) {
      targetStudents = db.students.filter((s) => s.class === input.targetClass);
    } else if (input.audience === 'SPECIFIC_STUDENTS' && Array.isArray(input.targetStudentIds)) {
      targetStudents = db.students.filter((s) => input.targetStudentIds!.includes(s.id));
    }

    const recipientMap = new Map<string, { parentName: string; phone: string }>();
    for (const st of targetStudents) {
      if (st.parentWhatsapp && !recipientMap.has(st.parentWhatsapp)) {
        recipientMap.set(st.parentWhatsapp, {
          parentName: st.parentName,
          phone: st.parentWhatsapp,
        });
      }
    }

    const recipients = Array.from(recipientMap.values());
    let sentCount = 0;
    let failedCount = 0;

    for (const rec of recipients) {
      try {
        const res = await whatsappService.sendBroadcastNotice(rec.phone, rec.parentName, input.message);
        if (res.success) sentCount++;
        else failedCount++;
      } catch {
        failedCount++;
      }
    }

    const notice: BulkNotice = {
      id: `not-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: input.title,
      message: input.message,
      audience: input.audience,
      targetClass: input.targetClass,
      targetStudentIds: input.targetStudentIds,
      totalRecipients: recipients.length,
      sentCount,
      failedCount,
      status: failedCount === 0 ? 'Sent' : sentCount > 0 ? 'Partial' : 'Failed',
      createdAt: new Date().toISOString(),
    };

    db.notices = [notice, ...(db.notices || [])];
    dbManager.saveDb(db);

    return { notice, sentCount, failedCount };
  }
}
