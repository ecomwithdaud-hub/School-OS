import { NextRequest, NextResponse } from 'next/server';
import { checkAttendanceAndSendAlerts } from '@/modules/attendance/attendance.scheduler';

export const dynamic = 'force-dynamic';

/**
 * Daily 10:00 AM Attendance Alert Cron Endpoint
 * Can be called automatically by external cron services (e.g. Vercel Cron, Netlify Scheduled Functions, GitHub Actions)
 * or triggered manually by school administration.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || undefined;

    const result = await checkAttendanceAndSendAlerts(date);

    return NextResponse.json({
      success: true,
      message: `Attendance alert scheduler executed for date ${result.dateChecked}`,
      result,
    });
  } catch (error: any) {
    console.error('Error running attendance cron job:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Cron execution failed' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
