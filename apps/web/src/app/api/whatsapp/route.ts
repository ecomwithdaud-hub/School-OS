import { NextRequest, NextResponse } from 'next/server';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';
import { dbManager } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const logs = whatsappService.getLogs();
    const db = dbManager.getDb();

    const stats = {
      total: logs.length,
      sent: logs.filter((l) => l.status === 'SENT').length,
      simulated: logs.filter((l) => l.status === 'SIMULATED').length,
      failed: logs.filter((l) => l.status === 'FAILED').length,
      isLiveConfigured: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID ? 'Configured (Active)' : 'Not Set (Sandbox Simulator Active)',
    };

    return NextResponse.json({
      success: true,
      stats,
      logs: logs.slice(0, 100),
    });
  } catch (error: any) {
    console.error('Error fetching WhatsApp logs:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, message, recipientName } = body;

    if (!to || !message) {
      return NextResponse.json(
        { success: false, error: 'Recipient phone number ("to") and message are required.' },
        { status: 400 }
      );
    }

    const result = await whatsappService.sendText(to, message, recipientName);

    return NextResponse.json({
      success: result.success,
      result,
    });
  } catch (error: any) {
    console.error('Error sending test WhatsApp:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send WhatsApp message' },
      { status: 500 }
    );
  }
}
