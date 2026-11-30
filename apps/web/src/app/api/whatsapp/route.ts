import { NextRequest, NextResponse } from 'next/server';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const logs = await whatsappService.getLogs();
    return NextResponse.json({
      success: true,
      logs,
      mode: process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID ? 'LIVE_META_CLOUD' : 'SANDBOX_SIMULATOR',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, message } = body;
    if (!to || !message) {
      return NextResponse.json({ success: false, error: 'Recipient phone and message required' }, { status: 400 });
    }
    const res = await whatsappService.sendText(to, message);
    return NextResponse.json({ success: res.success, result: res });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
