import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export interface SchoolNotificationItem {
  id: string;
  type: 'FEES' | 'ATTENDANCE' | 'EXAM' | 'HOMEWORK' | 'CIRCULAR';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  targetTab: string;
}

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  private static initialized = false;

  static async init() {
    if (this.initialized) return;
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'School OS Official Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4f46e5',
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      this.initialized = true;
    } catch (e) {
      console.warn('Notification permission request error:', e);
    }
  }

  static async triggerNativeNotification(title: string, body: string, data: Record<string, any> = {}) {
    await this.init();
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: null, // deliver immediately
      });
    } catch (err) {
      console.warn('Failed to schedule native notification:', err);
    }
  }

  static async sendFeeReceived(studentName = 'Zoha Furqan', amount = '3,000.00', schoolName = 'The Rise Public School') {
    const title = 'Fees Notification';
    const body = `Dear parents, we have received Fees Amount Rs.${amount} for ${studentName} by ${schoolName} .`;
    await this.triggerNativeNotification(title, body, { type: 'FEES', studentName });
    return { title, body, targetTab: 'FEES' };
  }

  static async sendAbsentNotice(studentName = 'Zoha Furqan', dateStr?: string, schoolName = 'The Rise Public School') {
    const today = dateStr || new Date().toLocaleDateString('en-GB');
    const title = 'Absent Student';
    const body = `Absent Notice :${studentName} was absent on date ${today} from ${schoolName} .`;
    await this.triggerNativeNotification(title, body, { type: 'ATTENDANCE', studentName });
    return { title, body, targetTab: 'ATTENDANCE' };
  }

  static async sendExamResult(studentName = 'Zoha Furqan', term = '1st Term Exam', session = 'August 2026') {
    const title = 'Exam Result';
    const body = `Dear ${studentName}, your ${term} ${session} result has been published.`;
    await this.triggerNativeNotification(title, body, { type: 'EXAM', studentName });
    return { title, body, targetTab: 'ACADEMICS' };
  }

  static async sendHomework(studentName = 'Zoha Furqan', className = 'PG ROSE URDU', dueDate?: string) {
    const today = new Date().toLocaleDateString('en-GB');
    const due = dueDate || new Date(Date.now() + 86400000).toLocaleDateString('en-GB');
    const title = 'Homework';
    const body = `New Homework has been created for ${studentName} at ${today} for the class ${className}. Kindly submit your homework before ${due} .Thank you`;
    await this.triggerNativeNotification(title, body, { type: 'HOMEWORK', studentName });
    return { title, body, targetTab: 'ACADEMICS' };
  }
}
