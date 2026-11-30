import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { NoticesModule } from '@/modules/notices';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const notices = await prisma.notice.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({
      success: true,
      notices: notices.map((n) => ({
        ...n,
        audience:
          n.audienceType === 'CLASS'
            ? 'SPECIFIC_CLASS'
            : n.audienceType === 'STUDENT'
            ? 'SPECIFIC_STUDENTS'
            : 'ALL_PARENTS',
        status: n.failedCount === 0 ? 'Sent' : n.sentCount > 0 ? 'Partial' : 'Failed',
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, message, audience = 'ALL_PARENTS', targetClass, targetStudentIds } = body;

    if (!title || !message) {
      return NextResponse.json({ success: false, error: 'Title and message are required' }, { status: 400 });
    }

    const result = await NoticesModule.broadcastNotice({
      title,
      message,
      audience,
      targetClass,
      targetStudentIds,
    });

    return NextResponse.json({
      success: true,
      message: `Broadcast sent to ${result.sentCount} parent(s)`,
      notice: result.notice,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
