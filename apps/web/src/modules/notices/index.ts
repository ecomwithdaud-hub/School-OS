import { prisma, ensureSeeded } from '@/lib/prisma';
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
    await ensureSeeded();

    let targetStudents = await prisma.student.findMany({ where: { status: 'Active' } });

    if (input.audience === 'SPECIFIC_CLASS' && input.targetClass) {
      targetStudents = targetStudents.filter((s) => s.className === input.targetClass);
    } else if (input.audience === 'SPECIFIC_STUDENTS' && Array.isArray(input.targetStudentIds)) {
      targetStudents = targetStudents.filter((s) => input.targetStudentIds!.includes(s.id));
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

    const audienceType =
      input.audience === 'SPECIFIC_CLASS'
        ? 'CLASS'
        : input.audience === 'SPECIFIC_STUDENTS'
        ? 'STUDENT'
        : 'ALL';

    const notice = await prisma.notice.create({
      data: {
        title: input.title,
        message: input.message,
        audienceType,
        targetClass: input.targetClass || null,
        totalRecipients: recipients.length,
        sentCount,
        failedCount,
      },
    });

    return { notice, sentCount, failedCount };
  }
}
