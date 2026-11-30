import { dbManager, WhatsAppMessageLog } from '../../lib/db';

export interface SendWhatsAppResult {
  success: boolean;
  messageId?: string;
  status: 'SENT' | 'SIMULATED' | 'FAILED';
  error?: string;
  recipient: string;
  timestamp: string;
}

export class WhatsAppService {
  private token: string;
  private phoneNumberId: string;
  private verifyToken: string;
  private apiUrl: string;

  constructor() {
    this.token = process.env.WHATSAPP_TOKEN || '';
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
    this.verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'green_valley_verify_secret';
    this.apiUrl = `https://graph.facebook.com/v21.0/${this.phoneNumberId}/messages`;
  }

  // Normalize phone number (removes spaces, ensures country code)
  private normalizePhone(phone: string): string {
    let cleaned = phone.replace(/[^0-9]/g, '');
    // If 10-digit Indian phone without 91, prepend 91
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    return cleaned;
  }

  // 1. sendText(to, message)
  public async sendText(to: string, message: string, recipientName?: string): Promise<SendWhatsAppResult> {
    const normalizedTo = this.normalizePhone(to);
    const timestamp = new Date().toISOString();

    const logEntry: WhatsAppMessageLog = {
      id: `wamid-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      recipientPhone: to,
      recipientName,
      messageType: 'text',
      content: message,
      status: 'SIMULATED',
      timestamp,
    };

    // If live Meta API token & Phone ID are configured
    if (this.token && this.phoneNumberId) {
      try {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: normalizedTo,
            type: 'text',
            text: { preview_url: true, body: message },
          }),
        });

        const data = await response.json();
        if (response.ok && data.messages?.[0]?.id) {
          logEntry.status = 'SENT';
          logEntry.metaMessageId = data.messages[0].id;
          this.recordLog(logEntry);
          return { success: true, messageId: data.messages[0].id, status: 'SENT', recipient: to, timestamp };
        } else {
          logEntry.status = 'FAILED';
          logEntry.error = data.error?.message || 'Meta API error';
          this.recordLog(logEntry);
          return { success: false, status: 'FAILED', error: logEntry.error, recipient: to, timestamp };
        }
      } catch (err: any) {
        logEntry.status = 'FAILED';
        logEntry.error = err.message || 'Network error connecting to Meta WhatsApp Cloud API';
        this.recordLog(logEntry);
        return { success: false, status: 'FAILED', error: logEntry.error, recipient: to, timestamp };
      }
    }

    // Simulation / Sandbox Mode
    console.log(`[WHATSAPP-SIMULATOR] To: ${to} | Text: "${message}"`);
    logEntry.status = 'SIMULATED';
    this.recordLog(logEntry);
    return {
      success: true,
      messageId: logEntry.id,
      status: 'SIMULATED',
      recipient: to,
      timestamp,
    };
  }

  // 2. sendTemplate(to, templateName, languageCode, components)
  public async sendTemplate(
    to: string,
    templateName: string,
    languageCode: string = 'en',
    components: any[] = [],
    fallbackText?: string,
    recipientName?: string
  ): Promise<SendWhatsAppResult> {
    const normalizedTo = this.normalizePhone(to);
    const timestamp = new Date().toISOString();

    const logEntry: WhatsAppMessageLog = {
      id: `wamid-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      recipientPhone: to,
      recipientName,
      messageType: 'template',
      templateName,
      content: fallbackText || `Template: ${templateName}`,
      status: 'SIMULATED',
      timestamp,
    };

    if (this.token && this.phoneNumberId) {
      try {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: normalizedTo,
            type: 'template',
            template: {
              name: templateName,
              language: { code: languageCode },
              components,
            },
          }),
        });

        const data = await response.json();
        if (response.ok && data.messages?.[0]?.id) {
          logEntry.status = 'SENT';
          logEntry.metaMessageId = data.messages[0].id;
          this.recordLog(logEntry);
          return { success: true, messageId: data.messages[0].id, status: 'SENT', recipient: to, timestamp };
        } else {
          // Fallback to text if template is unapproved in sandbox
          console.warn(`Template ${templateName} rejected, attempting fallback sendText:`, data.error?.message);
          if (fallbackText) {
            return this.sendText(to, fallbackText, recipientName);
          }
          logEntry.status = 'FAILED';
          logEntry.error = data.error?.message || 'Template rejected';
          this.recordLog(logEntry);
          return { success: false, status: 'FAILED', error: logEntry.error, recipient: to, timestamp };
        }
      } catch (err: any) {
        logEntry.status = 'FAILED';
        logEntry.error = err.message;
        this.recordLog(logEntry);
        return { success: false, status: 'FAILED', error: logEntry.error, recipient: to, timestamp };
      }
    }

    // Simulation / Sandbox Mode
    console.log(`[WHATSAPP-SIMULATOR] Template: ${templateName} | To: ${to} | Fallback: "${fallbackText}"`);
    this.recordLog(logEntry);
    return {
      success: true,
      messageId: logEntry.id,
      status: 'SIMULATED',
      recipient: to,
      timestamp,
    };
  }

  // 3. sendDocument(to, documentUrl, filename, caption)
  public async sendDocument(
    to: string,
    documentUrl: string,
    filename: string,
    caption?: string,
    recipientName?: string
  ): Promise<SendWhatsAppResult> {
    const normalizedTo = this.normalizePhone(to);
    const timestamp = new Date().toISOString();

    const logEntry: WhatsAppMessageLog = {
      id: `wamid-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      recipientPhone: to,
      recipientName,
      messageType: 'document',
      content: `[Document: ${filename}] ${caption || ''} (URL: ${documentUrl})`,
      status: 'SIMULATED',
      timestamp,
    };

    if (this.token && this.phoneNumberId) {
      try {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: normalizedTo,
            type: 'document',
            document: {
              link: documentUrl,
              filename,
              caption: caption || filename,
            },
          }),
        });

        const data = await response.json();
        if (response.ok && data.messages?.[0]?.id) {
          logEntry.status = 'SENT';
          logEntry.metaMessageId = data.messages[0].id;
          this.recordLog(logEntry);
          return { success: true, messageId: data.messages[0].id, status: 'SENT', recipient: to, timestamp };
        }
      } catch (err: any) {
        logEntry.status = 'FAILED';
        logEntry.error = err.message;
        this.recordLog(logEntry);
        return { success: false, status: 'FAILED', error: logEntry.error, recipient: to, timestamp };
      }
    }

    console.log(`[WHATSAPP-SIMULATOR] Document: ${filename} to ${to} | Caption: "${caption}"`);
    this.recordLog(logEntry);
    return { success: true, messageId: logEntry.id, status: 'SIMULATED', recipient: to, timestamp };
  }

  // --- Specialized Business Automation Functions ---

  // Module 1: Admission Received
  public async sendAdmissionConfirmation(
    parentName: string,
    studentName: string,
    className: string,
    applicationNo: string,
    parentPhone: string
  ): Promise<SendWhatsAppResult> {
    const text = `Hello ${parentName}, Admission form received for ${studentName} | Class: ${className} | Application No: ${applicationNo}. We will contact you soon. - Green Valley School`;
    return this.sendTemplate(
      parentPhone,
      'gvs_admission_received',
      'en',
      [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: parentName },
            { type: 'text', text: studentName },
            { type: 'text', text: className },
            { type: 'text', text: applicationNo },
          ],
        },
      ],
      text,
      parentName
    );
  }

  // Module 1: Admission Confirmed
  public async sendAdmissionApproved(
    parentName: string,
    studentName: string,
    className: string,
    rollNo: string,
    parentPhone: string
  ): Promise<SendWhatsAppResult> {
    const text = `Hello ${parentName}, Congratulations! Admission for ${studentName} in Class ${className} has been CONFIRMED. Roll No: ${rollNo}. Welcome to Green Valley School!`;
    return this.sendText(parentPhone, text, parentName);
  }

  // Module 2: Fee Reminder
  public async sendFeeReminder(
    parentName: string,
    studentName: string,
    className: string,
    amount: number,
    dueDate: string,
    upiLink: string,
    parentPhone: string
  ): Promise<SendWhatsAppResult> {
    const text = `Hello ${parentName}, Fee of ₹${amount} for ${studentName} (${className}) is due on ${dueDate}. Pay here: ${upiLink} - Green Valley School`;
    return this.sendTemplate(
      parentPhone,
      'gvs_fee_reminder',
      'en',
      [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: parentName },
            { type: 'text', text: String(amount) },
            { type: 'text', text: studentName },
            { type: 'text', text: className },
            { type: 'text', text: dueDate },
            { type: 'text', text: upiLink },
          ],
        },
      ],
      text,
      parentName
    );
  }

  // Module 2: Fee Receipt
  public async sendFeeReceipt(
    parentName: string,
    studentName: string,
    className: string,
    amount: number,
    receiptNo: string,
    parentPhone: string,
    pdfDownloadUrl?: string
  ): Promise<SendWhatsAppResult> {
    const text = `Hello ${parentName}, Payment received! Fee of ₹${amount} for ${studentName} (${className}) is marked PAID. Receipt No: ${receiptNo}. Download Receipt: ${pdfDownloadUrl || 'Visit School Portal'} - Green Valley School`;
    return this.sendText(parentPhone, text, parentName);
  }

  // Module 3: Absent Alert
  public async sendAbsentAlert(
    parentName: string,
    studentName: string,
    className: string,
    date: string,
    parentPhone: string
  ): Promise<SendWhatsAppResult> {
    const text = `Hello ${parentName}, Your child ${studentName} (Class ${className}) was marked Absent today (${date}). If this is a mistake, please contact school. - Green Valley School`;
    return this.sendTemplate(
      parentPhone,
      'gvs_attendance_absent',
      'en',
      [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: parentName },
            { type: 'text', text: studentName },
            { type: 'text', text: className },
            { type: 'text', text: date },
          ],
        },
      ],
      text,
      parentName
    );
  }

  // Module 5: Bulk Broadcast Notice
  public async sendBroadcastNotice(
    parentPhone: string,
    parentName: string,
    noticeMessage: string
  ): Promise<SendWhatsAppResult> {
    const text = `NOTICE: ${noticeMessage} - Green Valley School`;
    return this.sendText(parentPhone, text, parentName);
  }

  // Record outbox log in the persistent database
  private recordLog(log: WhatsAppMessageLog) {
    try {
      const db = dbManager.getDb();
      db.whatsappLogs = [log, ...(db.whatsappLogs || [])];
      // Keep last 200 logs
      if (db.whatsappLogs.length > 200) {
        db.whatsappLogs = db.whatsappLogs.slice(0, 200);
      }
      dbManager.saveDb(db);
    } catch (e) {
      console.warn('Could not record whatsapp log:', e);
    }
  }

  public getLogs(): WhatsAppMessageLog[] {
    return dbManager.getDb().whatsappLogs || [];
  }
}

export const whatsappService = new WhatsAppService();
