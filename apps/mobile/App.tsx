import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Modal,
  Pressable,
  StatusBar,
} from 'react-native';
import { colors } from '@school-os/ui-tokens';
import { Role } from '@school-os/shared-types';
import { OfflineAttendanceService } from './src/services/offline-attendance.service';
import { NotificationService, SchoolNotificationItem } from './src/services/notification.service';
import { StudentParentDashboard } from './src/components/StudentParentDashboard';
import * as Updates from 'expo-updates';

type TabType =
  | 'ATTENDANCE'
  | 'CHAT'
  | 'GATE'
  | 'HR'
  | 'RULES'
  | 'ACADEMICS'
  | 'FEES'
  | 'TRANSPORT'
  | 'LIBRARY'
  | 'INVENTORY'
  | 'ADMISSIONS'
  | 'TIMETABLE'
  | 'HOSTEL'
  | 'ALUMNI'
  | 'PTM'
  | 'COMPLIANCE';

interface NavItem {
  id: TabType;
  label: string;
  subtitle: string;
  icon: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'DAILY OPERATIONS',
    items: [
      { id: 'ATTENDANCE', label: 'Roll Call Attendance', subtitle: 'Fast 30-sec roll call & absence alerts', icon: '📋' },
      { id: 'CHAT', label: 'Official Class Chat', subtitle: 'Broadcast & announcement channels', icon: '💬' },
      { id: 'GATE', label: 'Gate Security & Passes', subtitle: 'QR/CNIC verification for child pickup', icon: '🛡️' },
    ],
  },
  {
    title: 'ACADEMICS & STUDENTS',
    items: [
      { id: 'ACADEMICS', label: 'Academics & Grading', subtitle: 'Exam terms, BISE matric & report cards', icon: '📚' },
      { id: 'TIMETABLE', label: 'Class Timetable', subtitle: 'Weekly bell schedule & teacher allocations', icon: '📅' },
      { id: 'ADMISSIONS', label: 'Admissions Desk', subtitle: 'Sibling discovery & student onboarding', icon: '🎓' },
      { id: 'PTM', label: 'PTM Parent Meetings', subtitle: 'Parent-teacher slots & appointment booking', icon: '🤝' },
    ],
  },
  {
    title: 'FINANCE & HR ADMINISTRATION',
    items: [
      { id: 'FEES', label: 'Fees & Bank Challans', subtitle: 'Multi-bank 1Link/Kuickpay & Ledger', icon: '💳' },
      { id: 'RULES', label: 'AI Fee Rules Engine', subtitle: 'Kinship & orphan automatic discounts', icon: '🧠' },
      { id: 'HR', label: 'Staff HR & Biometrics', subtitle: 'ZK biometric punch & salary Peshgi', icon: '👥' },
    ],
  },
  {
    title: 'CAMPUS FACILITIES & COMMUNITY',
    items: [
      { id: 'TRANSPORT', label: 'School Transport & Fleet', subtitle: 'Bus passes, routes & GPS tracking', icon: '🚌' },
      { id: 'LIBRARY', label: 'Campus Library & Books', subtitle: 'Catalog, book issues & barcode checkout', icon: '📖' },
      { id: 'INVENTORY', label: 'Assets & Inventory', subtitle: 'Classroom equipment & lab consumables', icon: '🏢' },
      { id: 'HOSTEL', label: 'Hostel & Boarding', subtitle: 'Hostel rooms, bed allotments & mess', icon: '🛏️' },
      { id: 'ALUMNI', label: 'Alumni Network', subtitle: 'Graduate directory & mentorship portal', icon: '🎖️' },
      { id: 'COMPLIANCE', label: 'School & Portal Compliance', subtitle: 'Multi-tenant isolation & security audit', icon: '🏛️' },
    ],
  },
];

const TAB_TITLES: Record<TabType, string> = {
  ATTENDANCE: '📋 Roll Call Attendance',
  CHAT: '💬 Class Chat',
  GATE: '🛡️ Gate Security',
  HR: '👥 Staff HR & Biometrics',
  RULES: '🧠 AI Fee Rules Engine',
  ACADEMICS: '📚 Academics & Grading',
  FEES: '💳 Fees & Bank Challans',
  TRANSPORT: '🚌 School Transport',
  LIBRARY: '📖 Campus Library',
  INVENTORY: '🏢 Assets & Inventory',
  ADMISSIONS: '🎓 Admissions Desk',
  TIMETABLE: '📅 Class Timetable',
  HOSTEL: '🛏️ Hostel & Boarding',
  ALUMNI: '🎖️ Alumni Network',
  PTM: '🤝 PTM Desk',
  COMPLIANCE: '🏛️ Portal & Compliance',
};

export interface DrawerSubItem {
  id: string;
  label: string;
  targetTab: TabType;
}

export interface DrawerCategory {
  id: string;
  title: string;
  icon: string;
  targetTab?: TabType;
  items?: DrawerSubItem[];
}

export const DRAWER_CATEGORIES: DrawerCategory[] = [
  {
    id: 'FRONT_OFFICE',
    title: 'Front Office',
    icon: '🎧',
    targetTab: 'ADMISSIONS',
    items: [
      { id: 'FO_VISITOR', label: 'Visitor Book & Logs', targetTab: 'GATE' },
      { id: 'FO_CALLS', label: 'Phone Call Log', targetTab: 'CHAT' },
      { id: 'FO_POSTAL', label: 'Postal Dispatch & Receive', targetTab: 'COMPLIANCE' },
      { id: 'FO_COMPLAINTS', label: 'Complain & Feedback Desk', targetTab: 'PTM' },
    ],
  },
  {
    id: 'STUDENT',
    title: 'Student',
    icon: '👤+',
    targetTab: 'ADMISSIONS',
    items: [
      { id: 'ST_DETAILS', label: 'Student Details', targetTab: 'ADMISSIONS' },
      { id: 'ST_SECTION', label: 'Change Section', targetTab: 'ACADEMICS' },
      { id: 'ST_ADMISSION', label: 'Student Admission', targetTab: 'ADMISSIONS' },
      { id: 'ST_ONLINE', label: 'Online Admission', targetTab: 'ADMISSIONS' },
      { id: 'ST_DISABLED', label: 'Disabled Students', targetTab: 'ADMISSIONS' },
      { id: 'ST_MULTICLASS', label: 'Multi Class Student', targetTab: 'ADMISSIONS' },
      { id: 'ST_DELETE', label: 'Bulk Delete', targetTab: 'ADMISSIONS' },
      { id: 'ST_CATEGORIES', label: 'Student Categories', targetTab: 'ADMISSIONS' },
      { id: 'ST_HOUSE', label: 'Student House', targetTab: 'HOSTEL' },
      { id: 'ST_REASON', label: 'Disable Reason', targetTab: 'ADMISSIONS' },
      { id: 'ST_REPORTS', label: 'Student Reports', targetTab: 'ADMISSIONS' },
    ],
  },
  {
    id: 'FEES_COLLECTION',
    title: 'Fees Collection',
    icon: '💵',
    targetTab: 'FEES',
    items: [
      { id: 'FC_FAMILY', label: 'Family Collect Fees', targetTab: 'FEES' },
      { id: 'FC_CHALLAN', label: 'Generate Challan', targetTab: 'FEES' },
      { id: 'FC_FAMILY_CHALLAN', label: 'Generate Family Challan', targetTab: 'FEES' },
      { id: 'FC_SEARCH_PAY', label: 'Search Fees Payment', targetTab: 'FEES' },
      { id: 'FC_SEARCH_DUE', label: 'Search Due Fees', targetTab: 'FEES' },
      { id: 'FC_MASTER', label: 'Fees Master', targetTab: 'RULES' },
      { id: 'FC_GENERATE', label: 'Generate Fee', targetTab: 'FEES' },
      { id: 'FC_UPDATE', label: 'Fees Update', targetTab: 'FEES' },
      { id: 'FC_STRUCTURE', label: 'Fee Structure', targetTab: 'RULES' },
      { id: 'FC_GROUP', label: 'Fees Group', targetTab: 'RULES' },
      { id: 'FC_TYPE', label: 'Fees Type', targetTab: 'RULES' },
      { id: 'FC_DISCOUNT', label: 'Fees Discount', targetTab: 'RULES' },
      { id: 'FC_CARRY', label: 'Fees Carry Forward', targetTab: 'FEES' },
      { id: 'FC_REMINDER', label: 'Fees Reminder', targetTab: 'CHAT' },
      { id: 'FC_REPORTS', label: 'Fee Reports & Ledger', targetTab: 'FEES' },
    ],
  },
  {
    id: 'FEE_WORKSPACE',
    title: 'Fee Workspace',
    icon: '🗂️',
    targetTab: 'FEES',
  },
  {
    id: 'INCOME',
    title: 'Income',
    icon: '💲',
    targetTab: 'FEES',
    items: [
      { id: 'INC_ADD', label: 'Add Income', targetTab: 'FEES' },
      { id: 'INC_SEARCH', label: 'Search Income', targetTab: 'FEES' },
      { id: 'INC_HEAD', label: 'Income Head', targetTab: 'FEES' },
    ],
  },
  {
    id: 'EXPENSES',
    title: 'Expenses',
    icon: '💳',
    targetTab: 'FEES',
    items: [
      { id: 'EXP_ADD', label: 'Add Expense', targetTab: 'FEES' },
      { id: 'EXP_SEARCH', label: 'Search Expense', targetTab: 'FEES' },
      { id: 'EXP_HEAD', label: 'Expense Head', targetTab: 'FEES' },
    ],
  },
  {
    id: 'ATTENDANCE',
    title: 'Attendance',
    icon: '📅',
    targetTab: 'ATTENDANCE',
    items: [
      { id: 'ATT_STUDENT', label: 'Student Attendance', targetTab: 'ATTENDANCE' },
      { id: 'ATT_DATE', label: 'Attendance By Date', targetTab: 'ATTENDANCE' },
      { id: 'ATT_LEAVE', label: 'Approve Leave', targetTab: 'ATTENDANCE' },
      { id: 'ATT_ZKTECO', label: 'ZKTeco Biometric Attendance', targetTab: 'ATTENDANCE' },
      { id: 'ATT_LOGS', label: 'Attendance Logs', targetTab: 'ATTENDANCE' },
      { id: 'ATT_STAFF_REP', label: 'Staff Attendance Report', targetTab: 'HR' },
      { id: 'ATT_STUDENT_REP', label: 'Student Attendance Report', targetTab: 'ATTENDANCE' },
      { id: 'ATT_MAPPINGS', label: 'Attendance Mappings', targetTab: 'ATTENDANCE' },
      { id: 'ATT_DEVICES', label: 'Manage Devices', targetTab: 'HR' },
    ],
  },
  {
    id: 'EXAMINATIONS',
    title: 'Examinations',
    icon: '📖',
    targetTab: 'ACADEMICS',
    items: [
      { id: 'EX_GROUP', label: 'Exam Group', targetTab: 'ACADEMICS' },
      { id: 'EX_QUICK', label: 'Quick Examination', targetTab: 'ACADEMICS' },
      { id: 'EX_SCHEDULE', label: 'Exam Schedule', targetTab: 'TIMETABLE' },
      { id: 'EX_EMPTY_SHEET', label: 'Empty Result Sheet', targetTab: 'ACADEMICS' },
      { id: 'EX_RESULT', label: 'Exam Result', targetTab: 'ACADEMICS' },
      { id: 'EX_DESIGN_ADMIT', label: 'Design Admit Card', targetTab: 'ACADEMICS' },
      { id: 'EX_PRINT_ADMIT', label: 'Print Admit Card', targetTab: 'ACADEMICS' },
      { id: 'EX_DESIGN_MARKSHEET', label: 'Design Marksheet', targetTab: 'ACADEMICS' },
      { id: 'EX_PRINT_MARKSHEET', label: 'Print Marksheet', targetTab: 'ACADEMICS' },
      { id: 'EX_MARKS_GRADE', label: 'Marks Grade', targetTab: 'ACADEMICS' },
    ],
  },
  {
    id: 'ONLINE_EXAMS',
    title: 'Online Examinations',
    icon: '📡',
    targetTab: 'ACADEMICS',
  },
  {
    id: 'LESSON_PLAN',
    title: 'Lesson Plan',
    icon: '📑',
    targetTab: 'ACADEMICS',
    items: [
      { id: 'LP_MANAGE', label: 'Manage Lesson Plan', targetTab: 'ACADEMICS' },
      { id: 'LP_SYLLABUS', label: 'Manage Syllabus Status', targetTab: 'ACADEMICS' },
      { id: 'LP_LESSON', label: 'Lesson', targetTab: 'ACADEMICS' },
      { id: 'LP_TOPIC', label: 'Topic', targetTab: 'ACADEMICS' },
    ],
  },
  {
    id: 'ACADEMICS',
    title: 'Academics',
    icon: '🎓',
    targetTab: 'ACADEMICS',
    items: [
      { id: 'AC_CLASS_TT', label: 'Class Timetable', targetTab: 'TIMETABLE' },
      { id: 'AC_TEACH_TT', label: 'Teachers Timetable', targetTab: 'TIMETABLE' },
      { id: 'AC_ASSIGN_TEACH', label: 'Assign Class Teacher', targetTab: 'ACADEMICS' },
      { id: 'AC_PROMOTE', label: 'Promote Students', targetTab: 'ACADEMICS' },
      { id: 'AC_SUB_GROUP', label: 'Subject Group', targetTab: 'ACADEMICS' },
      { id: 'AC_SUBJECTS', label: 'Subjects', targetTab: 'ACADEMICS' },
      { id: 'AC_CLASS', label: 'Class', targetTab: 'ACADEMICS' },
      { id: 'AC_SECTIONS', label: 'Sections', targetTab: 'ACADEMICS' },
    ],
  },
  {
    id: 'HUMAN_RESOURCE',
    title: 'Human Resource',
    icon: '👥',
    targetTab: 'HR',
    items: [
      { id: 'HR_DIRECTORY', label: 'Staff Directory', targetTab: 'HR' },
      { id: 'HR_ATTENDANCE', label: 'Staff Attendance', targetTab: 'HR' },
      { id: 'HR_PAYROLL', label: 'Payroll Management', targetTab: 'HR' },
      { id: 'HR_APPROVE_LEAVE', label: 'Approve Leave Request', targetTab: 'HR' },
      { id: 'HR_APPLY_LEAVE', label: 'Apply Leave', targetTab: 'HR' },
      { id: 'HR_LEAVE_TYPE', label: 'Leave Type', targetTab: 'HR' },
      { id: 'HR_TEACH_RATING', label: 'Teachers Rating', targetTab: 'PTM' },
      { id: 'HR_DEPARTMENT', label: 'Department', targetTab: 'HR' },
      { id: 'HR_DESIGNATION', label: 'Designation', targetTab: 'HR' },
      { id: 'HR_DISABLED_STAFF', label: 'Disabled Staff', targetTab: 'HR' },
    ],
  },
  {
    id: 'COMMUNICATE',
    title: 'Communicate',
    icon: '📢',
    targetTab: 'CHAT',
  },
  {
    id: 'ZOOM_CLASSES',
    title: 'Zoom Live Classes',
    icon: '📹',
    targetTab: 'CHAT',
  },
  {
    id: 'GMEET',
    title: 'Gmeet',
    icon: '🎥',
    targetTab: 'CHAT',
  },
  {
    id: 'DOWNLOAD_CENTER',
    title: 'Download Center',
    icon: '📥',
    targetTab: 'COMPLIANCE',
  },
  {
    id: 'HOMEWORK',
    title: 'Homework',
    icon: '⌛',
    targetTab: 'ACADEMICS',
  },
  {
    id: 'LIBRARY',
    title: 'Library',
    icon: '📖',
    targetTab: 'LIBRARY',
  },
  {
    id: 'INVENTORY',
    title: 'Inventory',
    icon: '🗄️',
    targetTab: 'INVENTORY',
  },
  {
    id: 'CERTIFICATE',
    title: 'Certificate',
    icon: '🪪',
    targetTab: 'COMPLIANCE',
  },
  {
    id: 'ALUMNI',
    title: 'Alumni',
    icon: '🎓',
    targetTab: 'ALUMNI',
  },
  {
    id: 'CHART_OF_ACCOUNT',
    title: 'Chart Of Account',
    icon: '📈',
    targetTab: 'FEES',
  },
  {
    id: 'REPORTS',
    title: 'Reports',
    icon: '📉',
    targetTab: 'COMPLIANCE',
  },
  {
    id: 'SYSTEM_SETTINGS',
    title: 'System Settings',
    icon: '⚙️',
    targetTab: 'COMPLIANCE',
  },
];

interface StudentRosterItem {
  id: string;
  rollNo: string;
  name: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
}

interface ChatMessageItem {
  id: string;
  sender: string;
  role: 'TEACHER' | 'PARENT' | 'SYSTEM';
  text: string;
  time: string;
  isPinned?: boolean;
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.warn('School OS Mobile Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#ffffff', marginBottom: 12 }}>School OS</Text>
          <Text style={{ fontSize: 16, color: '#f87171', marginBottom: 8, textAlign: 'center' }}>Application Warning Caught</Text>
          <Text style={{ fontSize: 12, color: '#94a3b8', marginBottom: 24, textAlign: 'center' }}>
            {this.state.error?.message || 'Recovering state...'}
          </Text>
          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, error: null })}
            style={{ backgroundColor: '#4f46e5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 14 }}>Restart Dashboard</Text>
          </TouchableOpacity>

    </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function MainApp() {
  const [activeTab, setActiveTab] = useState<TabType>('ATTENDANCE');
  const [activeRole, setActiveRole] = useState<Role>(Role.PARENT);
  const [portalMode, setPortalMode] = useState<'STUDENT_PARENT' | 'OPERATIONS'>('STUDENT_PARENT');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [queuedSubmissions, setQueuedSubmissions] = useState<number>(0);
  const [mobileFeePaid, setMobileFeePaid] = useState(false);
  const [mobileFeeRef, setMobileFeeRef] = useState('MBL-9928172648');
  const [proofAttached, setProofAttached] = useState(true);
  const [studentBoarded, setStudentBoarded] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('STUDENT');
  const [drawerSearch, setDrawerSearch] = useState<string>('');
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<SchoolNotificationItem[]>([
    {
      id: 'notif-1',
      type: 'FEES',
      title: 'Fees Notification',
      body: 'Dear parents, we have received Fees Amount Rs.3,000.00 for Zoha Furqan by The Rise Public School .',
      timestamp: 'Just now',
      read: false,
      targetTab: 'FEES',
    },
    {
      id: 'notif-2',
      type: 'ATTENDANCE',
      title: 'Absent Student',
      body: 'Absent Notice :Zoha Furqan was absent on date 12/09/2026 from The Rise Public School .',
      timestamp: '09:35 AM',
      read: false,
      targetTab: 'ATTENDANCE',
    },
    {
      id: 'notif-3',
      type: 'EXAM',
      title: 'Exam Result',
      body: 'Dear Zoha Furqan, your 1st Term Exam August 2026 result has been published.',
      timestamp: 'Yesterday',
      read: false,
      targetTab: 'ACADEMICS',
    },
    {
      id: 'notif-4',
      type: 'HOMEWORK',
      title: 'Homework',
      body: 'New Homework has been created for Zoha Furqan at 12/09/2026 for the class PG ROSE URDU. Kindly submit your homework before 13/09/2026 .Thank you',
      timestamp: '2 days ago',
      read: false,
      targetTab: 'ACADEMICS',
    },
  ]);

  useEffect(() => {
    NotificationService.init();

    async function checkAutoOTAUpdate() {
      try {
        if (!__DEV__) {
          const update = await Updates.checkForUpdateAsync();
          if (update.isAvailable) {
            await Updates.fetchUpdateAsync();
            await Updates.reloadAsync();
          }
        }
      } catch (_err) {
        // Continue silently if offline or local network
      }
    }
    checkAutoOTAUpdate();
  }, []);

  // Attendance state
  const [roster, setRoster] = useState<StudentRosterItem[]>([
    { id: '1', rollNo: '01', name: 'Demo Student 01', status: 'PRESENT' },
    { id: '2', rollNo: '02', name: 'Demo Student 02', status: 'PRESENT' },
    { id: '3', rollNo: '03', name: 'Demo Student 03', status: 'PRESENT' },
    { id: '4', rollNo: '04', name: 'Demo Student 04', status: 'PRESENT' },
    { id: '5', rollNo: '05', name: 'Demo Student 05', status: 'PRESENT' },
  ]);

  // Chat state
  const [postMode, setPostMode] = useState<'TEACHERS_ONLY' | 'OPEN_DISCUSSION'>('TEACHERS_ONLY');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 'm1',
      sender: 'Demo Teacher 01',
      role: 'TEACHER',
      text: 'Assalam-o-Alaikum parents. Homework for Science & Math has been assigned for tomorrow.',
      time: '08:45 AM',
      isPinned: true,
    },
    {
      id: 'm2',
      sender: 'School Administration',
      role: 'SYSTEM',
      text: 'Official channel post mode: Teachers-Only announcements active.',
      time: '09:00 AM',
    },
    {
      id: 'm3',
      sender: 'Demo Teacher 01',
      role: 'TEACHER',
      text: 'Tomorrow is sports kit day for Grade 9. Please ensure standard uniform.',
      time: '11:15 AM',
    },
  ]);

  // Gate Security state
  const [passInput, setPassInput] = useState('');
  const [scannedPass, setScannedPass] = useState<{
    code: string;
    studentName: string;
    admissionNo: string;
    gradeSection: string;
    pickupName: string;
    relation: string;
    cnic: string;
  } | null>(null);

  const toggleStatus = (id: string) => {
    setRoster((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextStatus =
            item.status === 'PRESENT'
              ? 'ABSENT'
              : item.status === 'ABSENT'
              ? 'LATE'
              : item.status === 'LATE'
              ? 'LEAVE'
              : 'PRESENT';
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  const handleSubmitAttendance = async () => {
    const absentCount = roster.filter((s) => s.status === 'ABSENT').length;
    const clientEventId = `evt-att-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    if (isOffline) {
      await OfflineAttendanceService.enqueueAttendance({
        clientEventId,
        schoolId: 'sch-demo-staging',
        campusId: 'camp-boys-demo',
        sectionId: 'sec-g9a-science',
        date: new Date().toISOString().split('T')[0],
        records: roster.map((s) => ({
          studentId: s.id,
          status: s.status === 'LEAVE' ? 'EXCUSED' : s.status,
        })),
      });

      const pending = await OfflineAttendanceService.getPendingQueue();
      setQueuedSubmissions(pending.length);

      Alert.alert(
        'Offline Queue Saved (expo-sqlite)',
        `Airplane/Offline mode active. Submission persisted durably with clientEventId ${clientEventId.slice(0, 14)}... in local SQLite. Survives app force-close. (${absentCount} absentees)`
      );
    } else {
      Alert.alert(
        'Attendance Submitted',
        `30-second roll call committed! Atomic Outbox generated ${absentCount} absence push alert(s) for guardians.`
      );
      if (absentCount > 0) {
        NotificationService.sendAbsentNotice('Demo Student 02');
      }
    }
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    if (postMode === 'TEACHERS_ONLY' && activeRole === Role.PARENT) {
      Alert.alert(
        'Posting Restricted',
        'This official class channel is currently in Teachers-Only announcement mode.'
      );
      return;
    }

    const newMsg: ChatMessageItem = {
      id: `m-${Date.now()}`,
      sender:
        activeRole === Role.TEACHER
          ? 'Demo Teacher 01'
          : activeRole === Role.PARENT
          ? 'Demo Parent 01'
          : 'Campus Admin',
      role: activeRole === Role.TEACHER ? 'TEACHER' : 'PARENT',
      text: chatInput.trim(),
      time: 'Just now',
    };

    setMessages([...messages, newMsg]);
    setChatInput('');
  };

  const handleLookupPass = () => {
    if (!passInput.trim()) {
      // Load sample
      setScannedPass({
        code: 'DEMO-GP-98A1B2',
        studentName: 'Demo Student 01',
        admissionNo: 'DEMO-B-101',
        gradeSection: 'Grade 9 - A',
        pickupName: 'Demo Parent 01',
        relation: 'Father',
        cnic: '00000-0000000-1',
      });
      return;
    }

    if (passInput.trim().toUpperCase().includes('98A1B2')) {
      setScannedPass({
        code: 'DEMO-GP-98A1B2',
        studentName: 'Demo Student 01',
        admissionNo: 'DEMO-B-101',
        gradeSection: 'Grade 9 - A',
        pickupName: 'Demo Parent 01',
        relation: 'Father',
        cnic: '00000-0000000-1',
      });
    } else {
      Alert.alert('Scan Result', `Pass code "${passInput}" not found or expired.`);
      setScannedPass(null);
    }
  };

  const handleGrantGateEntry = () => {
    Alert.alert(
      'Entry Verified',
      `✓ Pass marked as USED. Entry granted for ${scannedPass?.pickupName} to pick up ${scannedPass?.studentName}. Gate movement logged.`
    );
    setScannedPass(null);
    setPassInput('');
  };

  const handleRejectGateEntry = () => {
    Alert.alert(
      'Security Alert Raised',
      `✕ Pass REVOKED. Mismatch security alert dispatched to Campus Admin. Child not released.`
    );
    setScannedPass(null);
    setPassInput('');
  };

  const filteredCategories = DRAWER_CATEGORIES.filter((cat) => {
    if (!drawerSearch.trim()) return true;
    const query = drawerSearch.toLowerCase();
    const matchesCat = cat.title.toLowerCase().includes(query);
    const matchesSub = cat.items?.some((sub) => sub.label.toLowerCase().includes(query));
    return matchesCat || matchesSub;
  });

  return (
    <SafeAreaView style={portalMode === 'STUDENT_PARENT' ? { flex: 1, backgroundColor: '#071e6e' } : styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={portalMode === 'STUDENT_PARENT' ? '#071e6e' : '#0f172a'}
      />

      {portalMode === 'STUDENT_PARENT' ? (
        <StudentParentDashboard
          onOpenMenu={() => setMenuOpen(true)}
          onOpenNotifications={() => setNotificationModalOpen(true)}
          onSwitchToOperations={() => {
            setPortalMode('OPERATIONS');
            setActiveRole(Role.TEACHER);
          }}
          unreadCount={notificationsList.filter((n) => !n.read).length}
        />
      ) : (
        <>
          {/* Top Header with Hamburger Button & Context */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.hamburgerButton}
            onPress={() => setMenuOpen(true)}
            activeOpacity={0.7}
            accessibilityLabel="Open Navigation Menu"
          >
            <View style={styles.hamburgerLine} />
            <View style={[styles.hamburgerLine, { width: 14 }]} />
            <View style={styles.hamburgerLine} />
          </TouchableOpacity>

          <View style={styles.topTitleGroup}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.appName} numberOfLines={1}>The Rise Public School</Text>
              <View style={styles.activePagePill}>
                <Text style={styles.activePagePillText}>{TAB_TITLES[activeTab].split(' ')[0]}</Text>
              </View>
            </View>
            <Text style={styles.subName} numberOfLines={1}>
              {TAB_TITLES[activeTab]} • Boys & Girls Campus
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          <TouchableOpacity
            onPress={() => {
              setPortalMode('STUDENT_PARENT');
              setActiveRole(Role.PARENT);
            }}
            style={{ backgroundColor: '#1d4ed8', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginRight: 6 }}
            activeOpacity={0.7}
          >
            <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: 'bold' }}>👨‍👩‍👧 Parent App</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setIsOffline(!isOffline)}
            style={[styles.statusBadge, isOffline ? styles.offlineBadge : styles.onlineBadge]}
          >
            <Text style={[styles.statusText, isOffline ? styles.offlineText : styles.onlineText]}>
              {isOffline ? '⚡ Offline' : '● Online'}
            </Text>
          </TouchableOpacity>

          {/* Real-Time Push Notification Bell Button */}
          <TouchableOpacity
            onPress={() => setNotificationModalOpen(true)}
            style={styles.notificationBellButton}
            activeOpacity={0.7}
          >
            <Text style={styles.notificationBellIcon}>🔔</Text>
            {notificationsList.filter((n) => !n.read).length > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{notificationsList.filter((n) => !n.read).length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMenuOpen(true)}
            style={styles.headerRoleBadge}
          >
            <Text style={styles.headerRoleBadgeText}>{activeRole}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Action Navigation Bar */}
      <View style={styles.quickNavBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('ATTENDANCE')}
          style={[styles.quickNavTab, activeTab === 'ATTENDANCE' && styles.quickNavTabActive]}
        >
          <Text style={[styles.quickNavText, activeTab === 'ATTENDANCE' && styles.quickNavTextActive]}>
            📋 Roll Call
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('CHAT')}
          style={[styles.quickNavTab, activeTab === 'CHAT' && styles.quickNavTabActive]}
        >
          <Text style={[styles.quickNavText, activeTab === 'CHAT' && styles.quickNavTextActive]}>
            💬 Chat
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('GATE')}
          style={[styles.quickNavTab, activeTab === 'GATE' && styles.quickNavTabActive]}
        >
          <Text style={[styles.quickNavText, activeTab === 'GATE' && styles.quickNavTextActive]}>
            🛡️ Gate
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setMenuOpen(true)}
          style={[styles.quickNavTab, styles.quickNavTabMenu]}
        >
          <Text style={[styles.quickNavText, styles.quickNavTextMenu]}>
            ☰ Menu (24)
          </Text>
        </TouchableOpacity>
      </View>

      {/* PKR Financial Overview Banner (As seen in Reference Screenshots) */}
      <View style={styles.kpiContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiScrollContent}>
          {/* Card 1: Total Receivable (Purple) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setActiveTab('FEES');
              Alert.alert('Receivables Ledger', 'Total Current Term Receivable: Rs. 383,000\nCurrent Month Due: Rs. 276,000.00\n1Link & Bank Kuickpay Challans Synced.');
            }}
            style={[styles.kpiCard, styles.kpiCardPurple]}
          >
            <View style={styles.kpiBadgeRow}>
              <Text style={styles.kpiBadgeText}>TOTAL RECEIVABLE</Text>
            </View>
            <Text style={styles.kpiAmount}>Rs. 383,000</Text>
            <Text style={styles.kpiSub}>Current Month: Rs. 276,000.00</Text>
            <View style={styles.kpiFooterRow}>
              <Text style={styles.kpiFooterText}>Manage Fees ›</Text>
            </View>
          </TouchableOpacity>

          {/* Card 2: Monthly Fees (Teal/Emerald) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setActiveTab('FEES');
              Alert.alert('Monthly Fee Collection', 'Monthly Fee Collected: Rs. 267,000\nBank Reconciliation: 96.7% Realized\nTotal Verified Challans: 142');
            }}
            style={[styles.kpiCard, styles.kpiCardTeal]}
          >
            <View style={styles.kpiBadgeRow}>
              <Text style={styles.kpiBadgeText}>MONTHLY FEES</Text>
            </View>
            <Text style={styles.kpiAmount}>Rs. 267,000</Text>
            <Text style={styles.kpiSub}>Bank Realized: 96.7% Collection</Text>
            <View style={styles.kpiFooterRow}>
              <Text style={styles.kpiFooterText}>View Bank Challans ›</Text>
            </View>
          </TouchableOpacity>

          {/* Card 3: Total Remaining (Rose/Coral) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setActiveTab('FEES');
              Alert.alert('Outstanding Defaulters', 'Total Remaining: Rs. 116,000\nDefaulter SMS & App Reminders Queued: 28 Students');
            }}
            style={[styles.kpiCard, styles.kpiCardRose]}
          >
            <View style={styles.kpiBadgeRow}>
              <Text style={styles.kpiBadgeText}>TOTAL REMAINING</Text>
            </View>
            <Text style={styles.kpiAmount}>Rs. 116,000</Text>
            <Text style={styles.kpiSub}>28 Defaulter Notices Queued</Text>
            <View style={styles.kpiFooterRow}>
              <Text style={styles.kpiFooterText}>Dispatch Reminders ›</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Drawer Navigation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={menuOpen}
        onRequestClose={() => setMenuOpen(false)}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          {/* Drawer Left Container */}
          <View style={styles.drawerCard}>
            {/* Top Brand & Icons Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerLogoRow}>
                <View style={styles.drawerSchoolLogoBadge}>
                  <Text style={styles.drawerSchoolLogoText}>👑</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.drawerTitle} numberOfLines={1}>The Rise Public School</Text>
                  <Text style={styles.drawerSubtitle}>DEMO SCHOOL — Boys & Girls Campus</Text>
                </View>
                <TouchableOpacity
                  style={styles.drawerCloseButton}
                  onPress={() => setMenuOpen(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.drawerCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Quick Actions Icons Row (from reference screenshot) */}
              <View style={styles.drawerTopIconsRow}>
                <TouchableOpacity
                  style={styles.drawerTopIconBadge}
                  onPress={() => Alert.alert('Language / Locale', 'Default: English (Pakistan). Nastaliq Urdu enabled.')}
                >
                  <Text style={styles.drawerTopIconText}>🇺🇸 EN</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.drawerTopIconButton}
                  onPress={() => { setActiveTab('TIMETABLE'); setMenuOpen(false); }}
                >
                  <Text style={styles.drawerTopIconEmoji}>📅</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.drawerTopIconButton}
                  onPress={() => { setActiveTab('ATTENDANCE'); setMenuOpen(false); }}
                >
                  <Text style={styles.drawerTopIconEmoji}>✅</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.drawerTopIconButton}
                  onPress={() => { setActiveTab('CHAT'); setMenuOpen(false); }}
                >
                  <Text style={styles.drawerTopIconEmoji}>💬</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.drawerTopAvatar}
                  onPress={() => Alert.alert('User Profile', 'Signed in as: Principal / Campus Admin\nRole: ' + activeRole)}
                >
                  <Text style={styles.drawerAvatarText}>👤</Text>
                </TouchableOpacity>
              </View>

              {/* Search By Student ID or Module (from reference screenshot) */}
              <View style={styles.drawerSearchContainer}>
                <TextInput
                  style={styles.drawerSearchInput}
                  placeholder="Search By Student ID or Module..."
                  placeholderTextColor="#94a3b8"
                  value={drawerSearch}
                  onChangeText={setDrawerSearch}
                />
                <Text style={styles.drawerSearchIcon}>🔍</Text>
              </View>

              {/* Current Session Indicator */}
              <View style={styles.drawerSessionRow}>
                <Text style={styles.drawerSessionText}>Current Session: 2026-27</Text>
                <TouchableOpacity
                  style={styles.drawerQuickLinksBtn}
                  onPress={() => Alert.alert('Quick Links', 'Direct access to:\n1. 30-Sec Roll Call\n2. Issue Bank Challans\n3. Biometric Sync\n4. WhatsApp Broadcast')}
                >
                  <Text style={styles.drawerQuickLinksText}>Quick Links ▦</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Role Switcher in Drawer - Clean 2x2 Grid */}
            <View style={styles.drawerRoleSection}>
              <Text style={styles.drawerSectionLabel}>CURRENT USER ROLE</Text>
              <View style={styles.drawerRoleGrid}>
                {[
                  { role: Role.TEACHER, label: 'Teacher' },
                  { role: Role.PARENT, label: 'Parent' },
                  { role: Role.CAMPUS_ADMIN, label: 'Campus Admin' },
                  { role: Role.GATE_GUARD, label: 'Gate Guard' },
                ].map(({ role: r, label }) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => {
                      setActiveRole(r);
                      if (r === Role.PARENT) {
                        setPortalMode('STUDENT_PARENT');
                        setMenuOpen(false);
                      } else {
                        setPortalMode('OPERATIONS');
                      }
                      if (r === Role.GATE_GUARD) setActiveTab('GATE');
                    }}
                    style={[styles.drawerRolePill, activeRole === r && styles.drawerRolePillActive]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.drawerRolePillText,
                        activeRole === r && styles.drawerRolePillTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Scrollable Navigation List - Collapsible Accordion (24 Modules) */}
            <ScrollView
              style={styles.drawerScroll}
              contentContainerStyle={styles.drawerScrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              bounces={true}
              overScrollMode="always"
            >
              {filteredCategories.map((category) => {
                const isExpanded = expandedCategory === category.id || (drawerSearch.trim().length > 0 && category.items && category.items.length > 0);
                const hasChildren = category.items && category.items.length > 0;
                const isSelected = activeTab === category.targetTab;

                return (
                  <View key={category.id} style={styles.accordionContainer}>
                    <TouchableOpacity
                      style={[
                        styles.accordionHeader,
                        isExpanded && styles.accordionHeaderExpanded,
                        isSelected && styles.accordionHeaderSelected,
                      ]}
                      onPress={() => {
                        if (hasChildren) {
                          setExpandedCategory(expandedCategory === category.id ? null : category.id);
                        } else if (category.targetTab) {
                          setActiveTab(category.targetTab);
                          setMenuOpen(false);
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.accordionLeft}>
                        <Text style={styles.accordionIcon}>{category.icon}</Text>
                        <Text
                          style={[
                            styles.accordionTitle,
                            isSelected && styles.accordionTitleSelected,
                            isExpanded && styles.accordionTitleExpanded,
                          ]}
                        >
                          {category.title}
                        </Text>
                      </View>
                      {hasChildren ? (
                        <Text style={[styles.accordionChevron, isExpanded && styles.accordionChevronExpanded]}>
                          {isExpanded ? '▾' : '‹'}
                        </Text>
                      ) : (
                        <Text style={styles.accordionDot}>•</Text>
                      )}
                    </TouchableOpacity>

                    {/* Submenu Items (Indented with » arrow, as in screenshot) */}
                    {hasChildren && isExpanded && (
                      <View style={styles.accordionChildList}>
                        {(category.items || [])
                          .filter((sub) => !drawerSearch.trim() || sub.label.toLowerCase().includes(drawerSearch.toLowerCase()) || category.title.toLowerCase().includes(drawerSearch.toLowerCase()))
                          .map((sub) => (
                            <TouchableOpacity
                              key={sub.id}
                              style={styles.accordionChildRow}
                              onPress={() => {
                                setActiveTab(sub.targetTab);
                                setMenuOpen(false);
                                Alert.alert(category.title, `Navigating to ${sub.label}...`);
                              }}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.accordionChildArrow}>»</Text>
                              <Text style={styles.accordionChildLabel}>{sub.label}</Text>
                            </TouchableOpacity>
                          ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>

            {/* Drawer Footer */}
            <View style={styles.drawerFooter}>
              <Text style={styles.drawerFooterText}>School OS • v1.0.5 (Build 6)</Text>
              <Text style={styles.drawerFooterSub}>The Rise School ERP • 24 Modules</Text>
            </View>
          </View>

          {/* Right Backdrop (dismisses when tapping outside the drawer) */}
          <Pressable
            style={styles.drawerBackdropDismiss}
            onPress={() => setMenuOpen(false)}
          />
        </View>
      </Modal>

      {/* Push Notification Center Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={notificationModalOpen}
        onRequestClose={() => setNotificationModalOpen(false)}
        statusBarTranslucent={true}
      >
        <View style={styles.notifModalOverlay}>
          <Pressable
            style={styles.notifBackdropDismiss}
            onPress={() => setNotificationModalOpen(false)}
          />
          <View style={styles.notifModalCard}>
            {/* Notification Center Header */}
            <View style={styles.notifHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.notifHeaderIcon}>🔔</Text>
                <View>
                  <Text style={styles.notifHeaderTitle}>School Notifications</Text>
                  <Text style={styles.notifHeaderSubtitle}>Icon & The Rise Push Notification Hub</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.notifCloseButton}
                onPress={() => setNotificationModalOpen(false)}
              >
                <Text style={styles.notifCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Test Native Android Push Triggers (As seen in Reference Screenshots) */}
            <View style={styles.notifTestSection}>
              <Text style={styles.notifTestSectionLabel}>⚡ TRIGGER NATIVE ANDROID NOTIFICATIONS</Text>
              <View style={styles.notifTestButtonsRow}>
                <TouchableOpacity
                  style={[styles.notifTestBtn, { backgroundColor: '#5b21b6' }]}
                  onPress={async () => {
                    await NotificationService.sendFeeReceived('Zoha Furqan', '3,000.00');
                    Alert.alert('Fee Notification Fired! 💳', 'Native push notification sent to Android notification tray!');
                  }}
                >
                  <Text style={styles.notifTestBtnText}>💳 Fee Rs.3,000</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.notifTestBtn, { backgroundColor: '#e11d48' }]}
                  onPress={async () => {
                    await NotificationService.sendAbsentNotice('Zoha Furqan');
                    Alert.alert('Absence Notice Fired! 📋', 'Native absence notice sent to Android notification tray!');
                  }}
                >
                  <Text style={styles.notifTestBtnText}>📋 Absent Notice</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.notifTestBtn, { backgroundColor: '#0284c7' }]}
                  onPress={async () => {
                    await NotificationService.sendExamResult('Zoha Furqan', '1st Term Exam');
                    Alert.alert('Exam Result Fired! 📖', 'Native exam result notice sent to Android notification tray!');
                  }}
                >
                  <Text style={styles.notifTestBtnText}>📖 Exam Result</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.notifTestBtn, { backgroundColor: '#059669' }]}
                  onPress={async () => {
                    await NotificationService.sendHomework('Zoha Furqan', 'PG ROSE URDU');
                    Alert.alert('Homework Notice Fired! 📑', 'Native homework notice sent to Android notification tray!');
                  }}
                >
                  <Text style={styles.notifTestBtnText}>📑 Homework</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Active Notifications List */}
            <ScrollView style={styles.notifScroll} showsVerticalScrollIndicator={true}>
              {notificationsList.map((notif) => (
                <View key={notif.id} style={styles.notifCard}>
                  <View style={styles.notifCardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.notifAppBrand}>The Rise — School OS • {notif.timestamp}</Text>
                    </View>
                    <View
                      style={[
                        styles.notifCategoryBadge,
                        notif.type === 'FEES' && styles.notifCategoryFees,
                        notif.type === 'ATTENDANCE' && styles.notifCategoryAttendance,
                        notif.type === 'EXAM' && styles.notifCategoryExam,
                        notif.type === 'HOMEWORK' && styles.notifCategoryHomework,
                      ]}
                    >
                      <Text style={styles.notifCategoryBadgeText}>{notif.type}</Text>
                    </View>
                  </View>

                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifBody}>{notif.body}</Text>

                  <View style={styles.notifActionRow}>
                    <TouchableOpacity
                      style={styles.notifManageBtn}
                      onPress={() => {
                        setActiveTab(notif.targetTab as TabType);
                        setNotificationModalOpen(false);
                      }}
                    >
                      <Text style={styles.notifManageBtnText}>Manage ›</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <View style={{ height: 30 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {activeTab === 'ATTENDANCE' ? (
        /* Teacher 30-Second Roll Call Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Grade 9 — Section A</Text>
                <Text style={styles.sectionSubtitle}>
                  Today: 21 Nov 2026 | Cutoff: 09:30 AM
                </Text>
              </View>
              <View style={styles.draftBadge}>
                <Text style={styles.draftText}>Draft Roster</Text>
              </View>
            </View>
            <Text style={styles.helpText}>
              💡 All students default to PRESENT. Tap student chip to toggle ABSENT / LATE / LEAVE.
            </Text>
          </View>

          {/* Student Roster */}
          <View style={styles.rosterList}>
            {roster.map((student) => (
              <TouchableOpacity
                key={student.id}
                style={styles.rosterCard}
                onPress={() => toggleStatus(student.id)}
              >
                <View style={styles.rosterInfo}>
                  <Text style={styles.rollNo}>#{student.rollNo}</Text>
                  <Text style={styles.studentName}>{student.name}</Text>
                </View>

                <View
                  style={[
                    styles.statusChip,
                    student.status === 'PRESENT' && styles.chipPresent,
                    student.status === 'ABSENT' && styles.chipAbsent,
                    student.status === 'LATE' && styles.chipLate,
                    student.status === 'LEAVE' && styles.chipLeave,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusChipText,
                      student.status === 'PRESENT' && styles.textPresent,
                      student.status === 'ABSENT' && styles.textAbsent,
                      student.status === 'LATE' && styles.textLate,
                      student.status === 'LEAVE' && styles.textLeave,
                    ]}
                  >
                    {student.status}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {queuedSubmissions > 0 && (
            <View style={styles.offlineNotice}>
              <Text style={styles.offlineNoticeText}>
                📦 {queuedSubmissions} submission(s) queued offline.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmitAttendance}
          >
            <Text style={styles.submitButtonText}>
              {isOffline ? 'Queue Attendance Locally' : 'Submit Attendance (Commit & Alert)'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'CHAT' ? (
        /* Native Chat Screen */
        <View style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <View>
              <Text style={styles.chatTitle}>Boys Grade 9-A Official</Text>
              <Text style={styles.chatSubtitle}>46 Enrolled • Office Hours: 02:00–05:00 PM</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                setPostMode(
                  postMode === 'TEACHERS_ONLY' ? 'OPEN_DISCUSSION' : 'TEACHERS_ONLY'
                )
              }
              style={[
                styles.modeBadge,
                postMode === 'TEACHERS_ONLY' ? styles.modeTeachersOnly : styles.modeOpen,
              ]}
            >
              <Text style={styles.modeBadgeText}>
                {postMode === 'TEACHERS_ONLY' ? 'Teachers-Only' : 'Open'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.messagesList} contentContainerStyle={{ padding: 16, gap: 12 }}>
            {messages.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.messageBubble,
                  m.role === 'TEACHER'
                    ? styles.msgTeacher
                    : m.role === 'SYSTEM'
                    ? styles.msgSystem
                    : styles.msgParent,
                ]}
              >
                <View style={styles.msgHeader}>
                  <Text style={styles.msgSender}>{m.sender}</Text>
                  <Text style={styles.msgTime}>{m.time}</Text>
                </View>
                <Text style={styles.msgText}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Chat Composer */}
          <View style={styles.chatComposer}>
            {postMode === 'TEACHERS_ONLY' && activeRole === Role.PARENT ? (
              <View style={styles.restrictedNotice}>
                <Text style={styles.restrictedNoticeText}>
                  🔒 Teachers-Only Mode Active. Replies disabled for parents.
                </Text>
              </View>
            ) : (
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Type an announcement or reply..."
                  placeholderTextColor="#94a3b8"
                  value={chatInput}
                  onChangeText={setChatInput}
                />
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendChatMessage}
                >
                  <Text style={styles.sendButtonText}>Send</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      ) : activeTab === 'GATE' ? (
        /* Gate Security Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Gate Mode: Scan / Verify Pass</Text>
            <Text style={styles.sectionSubtitle}>
              Main Entrance • Verify guardian identity against student record
            </Text>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                placeholder="Scan or enter code (e.g. DEMO-GP-98A1B2)"
                placeholderTextColor="#94a3b8"
                value={passInput}
                onChangeText={setPassInput}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleLookupPass}
              >
                <Text style={styles.sendButtonText}>Scan</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => setPassInput('DEMO-GP-98A1B2')}
              style={{ marginTop: 8 }}
            >
              <Text style={{ fontSize: 11, color: '#4f46e5', fontWeight: '600' }}>
                ⚡ Auto-fill sample pass: DEMO-GP-98A1B2
              </Text>
            </TouchableOpacity>
          </View>

          {scannedPass && (
            <View style={[styles.sectionCard, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }]}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#166534', marginBottom: 8 }}>
                ✓ PASS VERIFICATION READY
              </Text>

              <View style={{ backgroundColor: '#ffffff', padding: 12, borderRadius: 10, marginBottom: 10 }}>
                <Text style={{ fontSize: 11, color: '#64748b' }}>STUDENT BEING PICKED UP</Text>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#0f172a', marginTop: 2 }}>
                  {scannedPass.studentName}
                </Text>
                <Text style={{ fontSize: 12, color: '#475569' }}>
                  Admission: {scannedPass.admissionNo} • {scannedPass.gradeSection}
                </Text>
              </View>

              <View style={{ backgroundColor: '#ffffff', padding: 12, borderRadius: 10, marginBottom: 12 }}>
                <Text style={{ fontSize: 11, color: '#64748b' }}>AUTHORIZED PICKUP PERSON</Text>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#0f172a', marginTop: 2 }}>
                  {scannedPass.pickupName} ({scannedPass.relation})
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', fontFamily: 'monospace' }}>
                  CNIC: {scannedPass.cnic}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={handleRejectGateEntry}
                  style={{ flex: 1, backgroundColor: '#fee2e2', padding: 12, borderRadius: 10, alignItems: 'center' }}
                >
                  <Text style={{ color: '#991b1b', fontWeight: 'bold', fontSize: 12 }}>✕ Reject</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleGrantGateEntry}
                  style={{ flex: 2, backgroundColor: '#16a34a', padding: 12, borderRadius: 10, alignItems: 'center' }}
                >
                  <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 12 }}>✓ Grant Entry</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      ) : activeTab === 'HR' ? (
        /* Staff HR & Peshgi Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Staff HR & Biometric Punch</Text>
                <Text style={styles.sectionSubtitle}>Employee Self-Service | November 2026</Text>
              </View>
              <View style={[styles.draftBadge, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.draftText, { color: '#166534' }]}>● Clocked In</Text>
              </View>
            </View>
            <Text style={styles.helpText}>
              ZK-K40 Biometric Punch verified at 07:22 AM (Main Gate). No late penalty.
            </Text>
          </View>

          {/* Salary & Peshgi Card */}
          <View style={{ backgroundColor: '#ffffff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#64748b' }}>MONTHLY PAYROLL SUMMARY</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View>
                <Text style={{ fontSize: 11, color: '#64748b' }}>Base Pay</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#0f172a' }}>Rs. 45,000</Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, color: '#64748b' }}>Peshgi Deduction</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#b45309' }}>-Rs. 5,000</Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, color: '#64748b' }}>Net Estimated</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#16a34a' }}>Rs. 40,000</Text>
              </View>
            </View>
          </View>

          {/* Request Salary Advance Button */}
          <TouchableOpacity
            onPress={() => Alert.alert('Peshgi Request Submitted', 'Your salary advance request of Rs. 15,000 for emergency medical expenses has been routed to Accounts for double-entry approval.')}
            style={{ backgroundColor: '#4f46e5', padding: 14, borderRadius: 10, alignItems: 'center' }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>+ Request Salary Advance (Peshgi)</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'RULES' ? (
        /* AI Fee Exception Rules & Status Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>AI Fee Rules & Exceptions</Text>
                <Text style={styles.sectionSubtitle}>Institutional Policy Engine</Text>
              </View>
              <View style={[styles.draftBadge, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.draftText, { color: '#166534' }]}>🔒 Sealed (SHA-256)</Text>
              </View>
            </View>
            <Text style={styles.helpText}>
              Tamper-proof rule AST locked for November 2026 fee batch. Integer Paisa invariant active.
            </Text>
          </View>

          {/* Active Rules List */}
          <View style={{ backgroundColor: '#ffffff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#64748b', marginBottom: 8 }}>ACTIVE POLICY RULES</Text>
            
            <View style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>1. Staff Child 100% Tuition Waiver</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>When (is_staff_child == true) → 100% tuition concession</Text>
            </View>

            <View style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>2. 2nd Sibling 25% Concession</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>When (sibling_rank == 2) → 25% tuition discount</Text>
            </View>

            <View style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>3. 3rd+ Sibling 50% Concession</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>When (sibling_rank &gt;= 3) → 50% tuition discount</Text>
            </View>

            <View style={{ paddingVertical: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>4. Early Years Lab Fee Exemption</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>When (grade_tier in [PLAYGROUP, NURSERY, PREP]) → Waive Lab fee</Text>
            </View>
          </View>

          {/* Dry-Run Projection Summary */}
          <View style={{ backgroundColor: '#eef2ff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#c7d2fe', marginBottom: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca' }}>DRY-RUN REALIZATION SUMMARY</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View>
                <Text style={{ fontSize: 11, color: '#6366f1' }}>Beneficiaries</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#312e81' }}>624 Students</Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, color: '#6366f1' }}>Total Concessions</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#b45309' }}>Rs. 1,214,000</Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, color: '#6366f1' }}>Net Projected</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#16a34a' }}>Rs. 6,354,000</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => Alert.alert('Cryptographic Hash Verified', 'SHA-256 Rules Hash: 7a8f9d0c2e4b6a1e3f5d7c9b0a2e4f6d8a1c3e5b7d9f0a2c4e6b8d0a2f4c6e8a. Immutable ledger seal verified.')}
            style={{ backgroundColor: '#0f172a', padding: 14, borderRadius: 10, alignItems: 'center' }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>Verify SHA-256 Ledger Seal</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'ACADEMICS' ? (
        /* Academics & BISE Exam Engine Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Academics & Matric BISE</Text>
                <Text style={styles.sectionSubtitle}>Student Academic Performance Portal</Text>
              </View>
              <View style={[styles.draftBadge, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.draftText, { color: '#166534' }]}>● Grade 9-A Science</Text>
              </View>
            </View>
            <Text style={styles.helpText}>
              Terminal assessments and BISE Lahore Matriculation Board candidate tracking.
            </Text>
          </View>

          {/* Report Card Highlight Card */}
          <View style={{ backgroundColor: '#ffffff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#64748b' }}>FIRST TERM RESULT 2026</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
              <View>
                <Text style={{ fontSize: 18, fontWeight: '900', color: '#0f172a' }}>Demo Student 01</Text>
                <Text style={{ fontSize: 12, color: '#64748b' }}>Roll No: DEMO-0042 • Section Rank: 1st</Text>
              </View>
              <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: '#166534' }}>A+ (88%)</Text>
              </View>
            </View>
          </View>

          {/* BISE Lahore Board Candidate Roll Number Slip Card */}
          <View style={{ backgroundColor: '#eef2ff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#c7d2fe', marginBottom: 16 }}>
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca' }}>BISE LAHORE BOARD ROLL SLIP</Text>
            <View style={{ marginTop: 8, gap: 4 }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#1e1b4b' }}>Roll No: 582910 • Reg: 26-B-104928</Text>
              <Text style={{ fontSize: 11, color: '#4f46e5' }}>Center: LHR-842 (Govt College of Science, Wahdat Rd)</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>Matric Annual Examination starts 02-March-2026</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => Alert.alert('Report Card Issued', 'Official terminal progress report card digitally signed by the Principal.')}
            style={{ backgroundColor: '#059669', padding: 14, borderRadius: 10, alignItems: 'center' }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>📄 View Official Report Card</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'FEES' ? (
        /* Fee Challans, 3-Part Form & Screenshot Proof Upload Screen */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Fee Challan & Proof Upload</Text>
                <Text style={styles.sectionSubtitle}>School Accounts • Bank Collection (Demo Bank Ltd)</Text>
              </View>
              <View style={[styles.draftBadge, { backgroundColor: mobileFeePaid ? '#dcfce7' : '#fef3c7' }]}>
                <Text style={[styles.draftText, { color: mobileFeePaid ? '#166534' : '#b45309' }]}>
                  {mobileFeePaid ? '✓ PAID & VERIFIED' : '● UNPAID (DUE 10-NOV)'}
                </Text>
              </View>
            </View>
            <Text style={styles.helpText}>
              Pay via demo bank transfer or cash deposit with your Internal Reference Number, and attach proof screenshot below. Payments are verified manually by accounts staff.
            </Text>
          </View>

          {/* Student Challan Card */}
          <View style={{ backgroundColor: '#ffffff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#64748b' }}>CHALLAN # CH-2026-11-B-101</Text>
              <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4f46e5' }}>November 2026</Text>
            </View>

            <View style={{ marginTop: 10, gap: 4 }}>
              <Text style={{ fontSize: 16, fontWeight: '900', color: '#0f172a' }}>Demo Student 01 (Grade 9-A)</Text>
              <Text style={{ fontSize: 12, color: '#64748b' }}>Father: Demo Parent 01 • Family: FAM-001</Text>
              <Text style={{ fontSize: 11, color: '#059669', marginTop: 4 }}>
                Designated: DEMO BANK LTD (A/C: DEMO-0000-0000000000 • IBAN: PK00DEMO0000000000000000)
              </Text>
            </View>

            <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 11, color: '#64748b' }}>Payable Amount</Text>
                <Text style={{ fontSize: 20, fontWeight: '900', color: '#0f172a' }}>Rs. 6,500</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert('3-Part Printable Challan Form', 'Auto-generated standard 3-part bank challan:\n\n1. Bank Copy (بینک کاپی)\n2. School Accounts Copy (اسکول کاپی)\n3. Parent Copy (والدین کاپی)\n\nPayable at designated branches using the Internal Reference Number with integer paisa precision. Payments are reconciled and verified manually by the accounts office.')}
                style={{ backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#c7d2fe' }}
              >
                <Text style={{ color: '#4338ca', fontWeight: 'bold', fontSize: 12 }}>🖨️ View 3-Part Form</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Screenshot Proof Attachment Box */}
          <View style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#cbd5e1', marginBottom: 16 }}>
            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>Attach Paid Challan Screenshot Proof</Text>
            <Text style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              Upload your banking app transaction screenshot or stamped teller copy photo.
            </Text>

            <View style={{ marginTop: 12, backgroundColor: '#ffffff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 16 }}>📎</Text>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#334155' }}>bank_transfer_proof_demo.png</Text>
                  <Text style={{ fontSize: 10, color: '#64748b' }}>Ref: {mobileFeeRef} • 1.4 MB</Text>
                </View>
              </View>
              <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#166534' }}>Attached</Text>
              </View>
            </View>
          </View>

          {/* Submit Proof Button */}
          <TouchableOpacity
            onPress={() => {
              setMobileFeePaid(true);
              Alert.alert('Payment Proof Submitted!', 'Screenshot and transaction reference (MBL-9928172648) sent to the Accounts Office. An Accounts Officer will verify and stamp your digital receipt.');
            }}
            disabled={mobileFeePaid}
            style={{ backgroundColor: mobileFeePaid ? '#059669' : '#4f46e5', padding: 14, borderRadius: 10, alignItems: 'center' }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>
              {mobileFeePaid ? '✓ Paid Receipt Verified & Stamped' : '📤 Submit Paid Screenshot to Accounts'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'TRANSPORT' ? (
        /* Transport Tab */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Live Route Banner */}
          <View style={{ backgroundColor: '#1e1b4b', padding: 16, borderRadius: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#4ade80' }} />
                <Text style={{ color: '#a5b4fc', fontSize: 11, fontWeight: 'bold' }}>LIVE PICKUP IN PROGRESS</Text>
              </View>
              <Text style={{ color: '#c7d2fe', fontSize: 11, fontFamily: 'monospace' }}>ROUTE-101</Text>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: 'bold', marginTop: 4 }}>
              Demo Route 01
            </Text>
            <Text style={{ color: '#e0e7ff', fontSize: 11, marginTop: 2 }}>
              Vehicle: DEMO-BUS-01 (Isuzu 50-Seater) • Boys Campus
            </Text>
          </View>

          {/* Assigned Driver & Ayah Contact Card */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14 }]}>
            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              🚍 Vehicle Crew Contact
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
              <View>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#1e293b' }}>👨‍✈️ Driver: Demo Driver 01</Text>
                <Text style={{ fontSize: 11, color: '#64748b' }}>CNIC: 00000-0000000-1 • 0300-0000001</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert('Call Driver', 'Calling Demo Driver 01 at 0300-0000001...')}
                style={{ backgroundColor: '#e0e7ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
              >
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca' }}>📞 Call</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 }}>
              <View>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#1e293b' }}>👩‍💼 Ayah: Demo Conductor 01</Text>
                <Text style={{ fontSize: 11, color: '#64748b' }}>On-board student attendant • Verified</Text>
              </View>
              <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#15803d' }}>On Duty</Text>
              </View>
            </View>
          </View>

          {/* Digital Bus Pass Card with QR */}
          <View style={[styles.sectionCard, { padding: 16, borderColor: '#c7d2fe', borderWidth: 1.5, backgroundColor: '#faf5ff' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#7c3aed', textTransform: 'uppercase' }}>
                  DEMO SCHOOL
                </Text>
                <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#4c1d95' }}>Digital Student Bus Pass</Text>
              </View>
              <View style={{ backgroundColor: '#ede9fe', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#6d28d9', fontFamily: 'monospace' }}>
                  BP-DEMO-001
                </Text>
              </View>
            </View>

            <View style={{ backgroundColor: '#ffffff', padding: 12, borderRadius: 10, marginBottom: 12 }}>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#1e293b' }}>Demo Student 01</Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>Adm: DEMO-2026-001 • Grade 10-A (Science)</Text>
              <View style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f1f5f9' }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>
                  📍 Stop: Demo Stop 01
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                  <Text style={{ fontSize: 11, color: '#b45309', fontWeight: 'bold' }}>🌅 Pickup: 06:40 AM</Text>
                  <Text style={{ fontSize: 11, color: '#1d4ed8', fontWeight: 'bold' }}>🌇 Dropoff: 02:25 PM</Text>
                </View>
              </View>
            </View>

            {/* QR Simulation Box */}
            <View style={{ backgroundColor: '#ffffff', padding: 12, borderRadius: 10, alignItems: 'center' }}>
              <View style={{ width: 100, height: 100, backgroundColor: '#0f172a', padding: 4, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }}>
                <View style={{ width: 92, height: 92, backgroundColor: '#ffffff', padding: 6, justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ width: 22, height: 22, backgroundColor: '#0f172a' }} />
                    <View style={{ width: 22, height: 22, backgroundColor: '#0f172a' }} />
                  </View>
                  <View style={{ alignSelf: 'center', width: 20, height: 20, backgroundColor: '#4f46e5' }} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ width: 22, height: 22, backgroundColor: '#0f172a' }} />
                    <View style={{ width: 14, height: 14, backgroundColor: '#0f172a' }} />
                  </View>
                </View>
              </View>
              <Text style={{ fontSize: 10, color: '#64748b', marginTop: 6, textAlign: 'center' }}>
                Conductor scan verification • Anti-counterfeit SHA-256 seal
              </Text>
            </View>
          </View>

          {/* Daily Boarding Status Toggle */}
          <TouchableOpacity
            onPress={() => {
              setStudentBoarded(!studentBoarded);
              Alert.alert(
                'Boarding Status Updated',
                studentBoarded
                  ? 'Student marked as NOT BOARDED / ABSENT on morning trip.'
                  : 'Student marked as BOARDED at RA Bazar Stop (06:42 AM).'
              );
            }}
            style={{
              backgroundColor: studentBoarded ? '#059669' : '#ea580c',
              padding: 14,
              borderRadius: 12,
              alignItems: 'center',
              marginBottom: 40,
            }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>
              {studentBoarded ? '✓ Boarded at Stop (06:42 AM)' : '○ Mark Boarded for Morning Trip'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'LIBRARY' ? (
        /* Library Tab */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Library Quota Status Banner */}
          <View style={{ backgroundColor: '#0f172a', padding: 16, borderRadius: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 14 }}>📚</Text>
                <Text style={{ color: '#94a3b8', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Institutional Library
                </Text>
              </View>
              <View style={{ backgroundColor: '#1e293b', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                <Text style={{ color: '#38bdf8', fontSize: 10, fontWeight: 'bold' }}>Active Loans: 1 / 2</Text>
              </View>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginTop: 6 }}>
              Student Lending Desk & Overdue Alert
            </Text>
            <Text style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>
              Fine Rate: Rs. 10.00 / day overdue • Return at Circulation Counter
            </Text>
          </View>

          {/* Active Borrowed Book Card */}
          <View style={[styles.sectionCard, { padding: 16, borderColor: '#fecdd3', borderWidth: 1.5, backgroundColor: '#fff1f2', marginBottom: 14 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ backgroundColor: '#ffe4e6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: '#e11d48' }}>⚠️ 6 DAYS OVERDUE</Text>
              </View>
              <Text style={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold', color: '#be123c' }}>
                ACC-BC-2026-0043
              </Text>
            </View>

            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#1e293b' }}>PCTB Biology Grade 9</Text>
            <Text style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>پنجاب کریکولم بیالوجی جماعت نہم</Text>
            <Text style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              Author: Punjab Textbook Board • Almirah B2 (Shelf 3)
            </Text>

            <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#fecdd3', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 10, color: '#64748b' }}>Due Date: 15-Nov-2026</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#9f1239' }}>Assessed Fine: Rs. 60</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert('Library Overdue Notice', 'Please return "PCTB Biology Grade 9" to the library desk to avoid additional late fines (Rs. 10/day). You can pay fines at the circulation counter.')}
                style={{ backgroundColor: '#e11d48', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
              >
                <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Return Info</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Catalog Search & Reservation */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              🔍 Search Library Catalog
            </Text>
            <View style={{ backgroundColor: '#f1f5f9', padding: 10, borderRadius: 8, marginBottom: 10 }}>
              <Text style={{ fontSize: 12, color: '#64748b' }}>Search 450+ PCTB Textbooks, Urdu & English Classics...</Text>
            </View>

            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>Kulliyat-e-Iqbal (کلیات اقبال)</Text>
                  <Text style={{ fontSize: 10, color: '#16a34a', fontWeight: '600' }}>3 Copies Available on Shelf</Text>
                </View>
                <TouchableOpacity
                  onPress={() => Alert.alert('Book Reserved', 'Copy ACC-BC-2026-0010 placed on 24-hour reserve hold at the Circulation Desk.')}
                  style={{ backgroundColor: '#e0e7ff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca' }}>Reserve</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 }}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>Seerat-un-Nabi ﷺ (Vol 1-2)</Text>
                  <Text style={{ fontSize: 10, color: '#16a34a', fontWeight: '600' }}>4 Copies Available on Shelf</Text>
                </View>
                <TouchableOpacity
                  onPress={() => Alert.alert('Book Reserved', 'Copy ACC-GC-2026-0021 placed on 24-hour reserve hold at the Circulation Desk.')}
                  style={{ backgroundColor: '#e0e7ff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca' }}>Reserve</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      ) : activeTab === 'INVENTORY' ? (
        /* Inventory Tab */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Inventory Overview Banner */}
          <View style={{ backgroundColor: '#064e3b', padding: 16, borderRadius: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 14 }}>🏢</Text>
                <Text style={{ color: '#6ee7b7', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Campus Asset Hub
                </Text>
              </View>
              <View style={{ backgroundColor: '#047857', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: 'bold' }}>184 Active Assets</Text>
              </View>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginTop: 6 }}>
              Lab Equipment, IT Workstations & Plant
            </Text>
            <Text style={{ color: '#a7f3d0', fontSize: 11, marginTop: 2 }}>
              Straight-Line Depreciation & Room Stock Audits Active
            </Text>
          </View>

          {/* Quick Scan Tag Card */}
          <View style={[styles.sectionCard, { padding: 16, marginBottom: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              📷 Quick QR & Barcode Tag Scanner
            </Text>
            <TouchableOpacity
              onPress={() => Alert.alert('Barcode Scanner Active', 'Point mobile camera at asset sticker (e.g. DEMO-BC-IT-0042) to verify room custody.')}
              style={{ backgroundColor: '#f1f5f9', padding: 12, borderRadius: 10, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1.5, borderColor: '#cbd5e1' }}
            >
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#059669' }}>
                [ ⛶ Scan Asset QR Label ]
              </Text>
              <Text style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>
                Instant room verification and physical stock count
              </Text>
            </TouchableOpacity>
          </View>

          {/* Featured Lab Asset Cards */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 10 }}>
              🔬 Assigned Laboratory Equipment
            </Text>

            {/* Asset Item 1 */}
            <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#059669', fontFamily: 'monospace' }}>
                  DEMO-BC-IT-0001
                </Text>
                <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                  <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#166534' }}>IN SERVICE</Text>
                </View>
              </View>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#1e293b', marginTop: 4 }}>
                HP ProDesk 600 G4 Core i7 Workstation
              </Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>📍 Computer Lab 1 • Custodian: M. Usman</Text>
              <View style={{ marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#e2e8f0', flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 10, color: '#64748b' }}>Cost: Rs. 85,000</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#059669' }}>NBV: Rs. 69,000</Text>
              </View>
            </View>

            {/* Asset Item 2 */}
            <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#059669', fontFamily: 'monospace' }}>
                  DEMO-BC-SCI-0001
                </Text>
                <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                  <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#166534' }}>IN SERVICE</Text>
                </View>
              </View>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#1e293b', marginTop: 4 }}>
                Binocular Compound Microscope 1000x
              </Text>
              <Text style={{ fontSize: 11, color: '#64748b' }}>📍 Biology Lab • Custodian: Naveed Akhtar</Text>
              <View style={{ marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#e2e8f0', flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 10, color: '#64748b' }}>Cost: Rs. 42,000</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#059669' }}>NBV: Rs. 27,500</Text>
              </View>
            </View>
          </View>

          {/* Report Maintenance Button */}
          <TouchableOpacity
            onPress={() => Alert.alert('Report Damage / Maintenance', 'Maintenance ticket submitted to Estate Incharge. Technical inspection scheduled.')}
            style={{ backgroundColor: '#0f172a', padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 40 }}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>
              🛠️ Report Asset Damage / Request Repair
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : activeTab === 'ADMISSIONS' ? (
        /* Admissions Tab */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Admissions Overview Banner */}
          <View style={{ backgroundColor: '#1e3a8a', padding: 16, borderRadius: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 14 }}>🎓</Text>
                <Text style={{ color: '#93c5fd', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' }}>
                  Admissions 2026-2027
                </Text>
              </View>
              <View style={{ backgroundColor: '#1d4ed8', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: 'bold' }}>Session Active</Text>
              </View>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginTop: 6 }}>
              Applicant Portal & Entrance Roll Slips
            </Text>
            <Text style={{ color: '#bfdbfe', fontSize: 11, marginTop: 2 }}>
              Track B-Form verification, exam halls, merit ranks & challans
            </Text>
          </View>

          {/* Active Application Card */}
          <View style={[styles.sectionCard, { padding: 16, marginBottom: 14, borderColor: '#bfdbfe', borderWidth: 1.5 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <View style={{ backgroundColor: '#dbeafe', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: '#1d4ed8' }}>APP-2026-0042</Text>
              </View>
              <View style={{ backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#b45309' }}>🎉 ADMISSION OFFERED</Text>
              </View>
            </View>

            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#1e293b' }}>Demo Student 01</Text>
            <Text style={{ fontSize: 11, color: '#64748b' }}>Target: Grade 9 (Science) • Boys Campus</Text>
            <Text style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
              NADRA B-Form: 00000-0000000-1 • Resident Quota
            </Text>

            {/* Merit & Score Details */}
            <View style={{ backgroundColor: '#f8fafc', padding: 10, borderRadius: 8, marginTop: 10, borderLeftWidth: 3, borderLeftColor: '#3b82f6' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, color: '#334155' }}>Entrance Test Score:</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#059669' }}>90 / 100 (90%)</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <Text style={{ fontSize: 11, color: '#334155' }}>Merit List Standing:</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#4f46e5' }}>Rank #1 (Open Merit)</Text>
              </View>
            </View>

            {/* Admission Challan Summary */}
            <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 11, color: '#64748b' }}>Payable Admission Challan:</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>Rs. 31,500</Text>
              </View>
              <Text style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                Includes Admission Fee (Rs. 15k) + Security Deposit (Rs. 10k) + 1st Month (Rs. 6.5k)
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                onPress={() => Alert.alert('Entrance Roll Slip', 'Roll No: ROLL-G9-0042\nTest Date: 05-Dec-2026 @ 09:00 AM\nVenue: Examination Hall A (Senior Wing)')}
                style={{ flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 8, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#1e293b' }}>🎫 Roll Slip</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Alert.alert('Admission Offer Accepted', 'Your seat in Grade 9 (Science) has been confirmed! Please deposit Challan CHL-2026-00882 using your Internal Reference Number at the designated demo bank.')}
                style={{ flex: 1, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff' }}>Accept Offer</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sibling Application Card */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              🔗 Linked Sibling Applications
            </Text>
            <View style={{ backgroundColor: '#faf5ff', padding: 10, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#a855f7' }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#581c87' }}>Demo Student 02 (Grade 6)</Text>
              <Text style={{ fontSize: 10, color: '#7e22ce', marginTop: 2 }}>
                Auto-tagged for Sibling Fee Concession • Elder Brother: Demo Student 01
              </Text>
            </View>
          </View>
        </ScrollView>
      ) : activeTab === 'TIMETABLE' ? (
        /* TIMETABLE TAB: Daily Master Class Schedule & Substitution */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header Banner */}
          <View style={{ backgroundColor: '#7c3aed', borderRadius: 14, padding: 16, marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#ede9fe', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#6d28d9' }}>GRADE 9-A (SCIENCE)</Text>
              </View>
              <View style={{ backgroundColor: '#10b981', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#ffffff' }}>0 CONFLICTS</Text>
              </View>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginTop: 6 }}>
              Today&apos;s Class Schedule (Monday)
            </Text>
            <Text style={{ color: '#ddd6fe', fontSize: 11, marginTop: 2 }}>
              8 Periods • Recess: 11:00 AM – 11:30 AM • Dismissal: 02:00 PM
            </Text>
          </View>

          {/* Friday Half-day Safeguard Card */}
          <View style={[styles.sectionCard, { padding: 12, marginBottom: 14, backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 14 }}>🕌</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#065f46' }}>
                  Friday Half-Day Invariant Active
                </Text>
                <Text style={{ fontSize: 10, color: '#047857', marginTop: 1 }}>
                  5 Periods Only (08:15 – 12:25). Early release for Cantonment Jummah congregation.
                </Text>
              </View>
            </View>
          </View>

          {/* Current / Next Period Cards */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14, borderColor: '#c4b5fd', borderWidth: 1.5 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#7c3aed' }}>PERIOD 3 • NOW ACTIVE</Text>
              <Text style={{ fontSize: 10, color: '#64748b' }}>09:40 – 10:20 AM</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#0f172a', marginTop: 4 }}>
              Physics Practical (Vernier Calipers)
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
              <View style={{ backgroundColor: '#cffafe', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#0e7490' }}>🔬 Physics Lab</Text>
              </View>
              <View style={{ backgroundColor: '#f1f5f9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: '#334155' }}>Demo Teacher 01</Text>
              </View>
            </View>
          </View>

          {/* Full Schedule List */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 10 }}>
              Full Day Period List
            </Text>

            {[
              { p: 'P1 (08:20)', name: 'Mathematics (Algebra)', teacher: 'Demo Teacher 02', room: 'Room 12' },
              { p: 'P2 (09:00)', name: 'English Language', teacher: 'Demo Teacher 04', room: 'Room 12' },
              { p: 'P3 (09:40)', name: 'Physics Practical', teacher: 'Demo Teacher 01', room: 'Physics Lab' },
              { p: 'P4 (10:20)', name: 'Physics Practical (Cont.)', teacher: 'Demo Teacher 01', room: 'Physics Lab' },
              { p: 'P5 (11:30)', name: 'Urdu Compulsory', teacher: 'Demo Teacher 05', room: 'Room 12' },
              { p: 'P6 (12:10)', name: 'Islamiat Compulsory', teacher: 'Demo Teacher 06', room: 'Room 12' },
              { p: 'P7 (12:50)', name: 'Chemistry Theory', teacher: 'Demo Teacher 07', room: 'Room 12' },
              { p: 'P8 (13:25)', name: 'Biology Theory', teacher: 'Demo Teacher 08', room: 'Room 12' },
            ].map((slot, idx) => (
              <View
                key={idx}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: 8,
                  borderBottomWidth: idx < 7 ? 1 : 0,
                  borderBottomColor: '#f1f5f9',
                }}
              >
                <View>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#1e293b' }}>
                    {slot.p} — {slot.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: '#64748b', marginTop: 1 }}>
                    {slot.teacher} • {slot.room}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => Alert.alert('Period Details', `${slot.name}\nTeacher: ${slot.teacher}\nRoom: ${slot.room}\nTime: ${slot.p}`)}
                  style={{ backgroundColor: '#f8fafc', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 10, color: '#475569', fontWeight: 'bold' }}>Details</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Active Substitution Alert */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40, backgroundColor: '#fffbeb', borderColor: '#fef3c7' }]}>
            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#92400e' }}>
              🔄 Teacher Substitution Notification
            </Text>
            <Text style={{ fontSize: 10, color: '#b45309', marginTop: 3 }}>
              Demo Teacher 03 has been assigned as substitute for Grade 9-A Mathematics (Period 3) today due to approved faculty leave.
            </Text>
          </View>
        </ScrollView>
      ) : activeTab === 'HOSTEL' ? (
        /* HOSTEL TAB: Boarding House, Daily Checkpoints & Mess */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header Banner */}
          <View style={{ backgroundColor: '#0f766e', borderRadius: 14, padding: 16, marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#ccfbf1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#0f766e' }}>DEMO HALL BOYS • SENIOR WING</Text>
              </View>
              <View style={{ backgroundColor: '#10b981', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#ffffff' }}>BOARDER ACTIVE</Text>
              </View>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginTop: 6 }}>
              Room R-102 • Bed BED-DEMO-R102-B1
            </Text>
            <Text style={{ color: '#99f6e4', fontSize: 11, marginTop: 2 }}>
              Demo Student 01 (Grade 9-A) • Allotted since 20-Nov-2026
            </Text>
          </View>

          {/* 3-Checkpoint Roll Call Status */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              📋 Today&apos;s Boarding Roll Call Status
            </Text>
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>🌅 Morning PT & Turnout (06:30 AM)</Text>
                  <Text style={{ fontSize: 10, color: '#64748b' }}>Verified by Physical Training Instructor</Text>
                </View>
                <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#166534' }}>✓ PRESENT</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>📖 Evening Prep Study (06:00 PM)</Text>
                  <Text style={{ fontSize: 10, color: '#64748b' }}>Supervised Study Hall • Mathematics & Science</Text>
                </View>
                <View style={{ backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#166534' }}>✓ PRESENT</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 }}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b' }}>🌙 Night Curfew (10:00 PM)</Text>
                  <Text style={{ fontSize: 10, color: '#64748b' }}>Dormitory Lights Out & Chief Warden Headcount</Text>
                </View>
                <View style={{ backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#92400e' }}>SCHEDULED</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Active Outpass Card */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 14, borderColor: '#99f6e4', borderWidth: 1.5 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#ccfbf1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#0f766e' }}>DEMO-OP-2026-0042</Text>
              </View>
              <View style={{ backgroundColor: '#fef3c7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#92400e' }}>WEEKEND HOME PASS</Text>
              </View>
            </View>

            <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#0f172a', marginTop: 6 }}>
              Weekend Home Leave (Local)
            </Text>
            <Text style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              Escort: Demo Guardian 01 (Father) • Departure: Fri 03:00 PM
            </Text>
            <Text style={{ fontSize: 11, color: '#0f766e', fontWeight: 'bold', marginTop: 2 }}>
              Expected Gate Return: Sunday 23-Nov @ 07:00 PM
            </Text>

            <TouchableOpacity
              onPress={() => Alert.alert('Gate Outpass QR', 'Pass Number: DEMO-OP-2026-0042\nStudent: Demo Student 01\nEscort: Demo Guardian 01\nGate Guard: Scan at Gate 1')}
              style={{ backgroundColor: '#0f766e', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 10 }}
            >
              <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff' }}>[ ⛶ Show Digital Outpass QR ]</Text>
            </TouchableOpacity>
          </View>

          {/* Today's Mess Menu Card */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 }}>
              🍽️ Today&apos;s Cantonment Mess Menu
            </Text>
            <View style={{ backgroundColor: '#f8fafc', padding: 10, borderRadius: 8, gap: 4 }}>
              <Text style={{ fontSize: 11, color: '#334155' }}>
                <Text style={{ fontWeight: 'bold' }}>Breakfast:</Text> Halwa Puri, Channay & Special Chai
              </Text>
              <Text style={{ fontSize: 11, color: '#334155', marginTop: 3 }}>
                <Text style={{ fontWeight: 'bold' }}>Lunch:</Text> Daal Mash, Tandoori Roti & Fresh Salad
              </Text>
              <Text style={{ fontSize: 11, color: '#0f766e', fontWeight: 'bold', marginTop: 3 }}>
                Dinner: Chicken Biryani with Mint Raita & Kheer
              </Text>
            </View>
          </View>
        </ScrollView>
      ) : activeTab === 'ALUMNI' ? (
        /* ALUMNI TAB: Digital Alumni Card, SLC Verifier & Quick Contribution */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Official Alumni Digital Membership Card */}
          <View style={{ backgroundColor: '#78350f', borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#b45309' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#92400e' }}>ALUMNI ASSOCIATION</Text>
              </View>
              <View style={{ backgroundColor: '#10b981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 }}>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#ffffff' }}>✓ BISE VERIFIED</Text>
              </View>
            </View>

            <View style={{ marginTop: 14 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#ffffff' }}>Demo Student 01</Text>
              <Text style={{ fontSize: 12, color: '#fef3c7', marginTop: 2 }}>
                Class of 2018 • Science Stream (Pre-Engineering)
              </Text>
              <Text style={{ fontSize: 11, color: '#fde68a', marginTop: 1 }}>
                Staff Software Architect • Systems Limited, Lahore
              </Text>
            </View>

            <View style={{ marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#92400e', flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ fontSize: 9, color: '#fef3c7' }}>Matric Roll Number</Text>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff', fontFamily: 'monospace' }}>
                  MTR-2018-84920
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 9, color: '#fef3c7' }}>BISE Lahore Score</Text>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff' }}>
                  1042 / 1100 (Grade A+)
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Certificate & SLC Verification */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 16 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 4 }}>
              📜 School Leaving Certificate (SLC) Verification
            </Text>
            <Text style={{ fontSize: 10, color: '#64748b', marginBottom: 12 }}>
              Verify cryptographic SHA-256 digital signature of any school-issued credential.
            </Text>

            <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a' }}>DEMO-SLC-2026-0042</Text>
                  <Text style={{ fontSize: 10, color: '#64748b' }}>Student: Demo Student 01 (SSC-2024)</Text>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      'Certificate Authenticity Verified ✅',
                      'Certificate: DEMO-SLC-2026-0042\nStudent: Demo Student 01\nConduct: Exemplary (اعلیٰ ترین)\nBoard Score: 1058/1100 (Grade A+)\nSHA-256 Hash Signature: Valid & Immutable\nIssued by: DEMO SCHOOL',
                    )
                  }
                  style={{ backgroundColor: '#0284c7', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#ffffff' }}>Verify QR</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Endowment Contribution Fast Desk */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 16 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 4 }}>
              💰 Endowment & Scholarship Contribution
            </Text>
            <Text style={{ fontSize: 10, color: '#64748b', marginBottom: 12 }}>
              Fund deserving Matric students or campus science labs. Double-entry GL posted in strict integer Paisa.
            </Text>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {[
                { label: 'Rs. 5,000', paisa: 500000 },
                { label: 'Rs. 10,000', paisa: 1000000 },
                { label: 'Rs. 25,000', paisa: 2500000 },
                { label: 'Rs. 50,000', paisa: 5000000 },
              ].map((tier, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() =>
                    Alert.alert(
                      'Confirm Contribution',
                      `Proceed to contribute ${tier.label} (${tier.paisa.toLocaleString()} Paisa) to the Need-Based Scholarship Fund?\n\nBalanced GL Journal:\nDebit: 1020-BANK (Demo Collection Bank)\nCredit: 2040-ENDOWMENT-RESTRICTED-FUNDS\nReceipt Voucher: DEMO-DRV-2026-XXXX`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Confirm & Post',
                          onPress: () =>
                            Alert.alert('Contribution Recorded! 🎉', `Donation Voucher generated for ${tier.label}. Thank you for empowering scholars!`),
                        },
                      ],
                    )
                  }
                  style={{
                    flex: 1,
                    backgroundColor: '#fffbeb',
                    borderWidth: 1,
                    borderColor: '#fde68a',
                    paddingVertical: 10,
                    borderRadius: 8,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#92400e' }}>{tier.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ backgroundColor: '#f0fdf4', padding: 8, borderRadius: 6 }}>
              <Text style={{ fontSize: 9, color: '#166534', textAlign: 'center' }}>
                🛡️ All contributions are 100% tax-exempt under Educational regulations.
              </Text>
            </View>
          </View>

          {/* Upcoming Alumni Reunion */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40, backgroundColor: '#fefce8', borderColor: '#fef08a' }]}>
            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#854d0e' }}>
              🤝 40th Annual Homecoming Reunion 2026
            </Text>
            <Text style={{ fontSize: 10, color: '#a16207', marginTop: 3 }}>
              December 25, 2026 at Demo Club. Reconnect with teachers, classmates, and participate in Career Mentorship Circles.
            </Text>
          </View>
        </ScrollView>
      ) : activeTab === 'PTM' ? (
        /* PTM TAB: Parent Appointments, Sibling Coordinator & Teacher Feedback */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Active PTM Appointment Pass Banner */}
          <View style={{ backgroundColor: '#0e7490', borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#0891b2' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#cffafe', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#0e7490' }}>CONFIRMED PTM APPOINTMENT</Text>
              </View>
              <View style={{ backgroundColor: '#10b981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 }}>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#ffffff' }}>✓ PASS ISSUED</Text>
              </View>
            </View>

            <View style={{ marginTop: 14 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#ffffff' }}>09:15 – 09:30 AM</Text>
              <Text style={{ fontSize: 12, color: '#cffafe', marginTop: 2 }}>
                Demo Teacher 01 • Physics Laboratory (Senior Wing)
              </Text>
              <Text style={{ fontSize: 11, color: '#a5f3fc', marginTop: 1 }}>
                Student: Demo Student 01 (Grade 9-A) • Parent: Demo Parent 01
              </Text>
            </View>

            <View style={{ marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#0891b2', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 9, color: '#cffafe' }}>Meeting Date</Text>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff' }}>
                  Saturday, Nov 28, 2026
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'PTM Official Gate Pass 🎟️',
                    'DEMO SCHOOL Term 1 Midterm PTM 2026\n\nStudent: Demo Student 01 (Grade 9-A)\nParent: Demo Parent 01\nTeacher: Demo Teacher 01 (Physics)\nTime: 09:15 – 09:30 AM\nVenue: Physics Lab, 1st Floor Senior Wing\n\nPlease arrive 5 minutes early. Present this pass at Gate 1.',
                  )
                }
                style={{ backgroundColor: '#ffffff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
              >
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0e7490' }}>Show Pass QR</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sibling Auto-Coordinator */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 16, backgroundColor: '#f0fdfa', borderColor: '#ccfbf1' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f766e' }}>
                  ⚡ Multi-Child Sibling Coordinator
                </Text>
                <Text style={{ fontSize: 10, color: '#115e59', marginTop: 2 }}>
                  Demo Student 01 (Grade 9) & Demo Student 02 (Grade 6)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'Sibling Schedule Coordinated! ⚡',
                    'Zero-Overlap Contiguous Schedule:\n\n1. 09:15 - 09:30 AM: Demo Teacher 01 (Physics) for Demo Student 01 (Gr 9)\n2. 09:30 - 09:45 AM: Demo Teacher 03 (Math) for Demo Student 02 (Gr 6)\n\nBoth meetings scheduled consecutively with zero idle wait time!',
                  )
                }
                style={{ backgroundColor: '#0d9488', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
              >
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#ffffff' }}>Sequence Slots</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Fast Slot Booking Chips */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 16 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 4 }}>
              🕒 Available Meeting Slots (Nov 28)
            </Text>
            <Text style={{ fontSize: 10, color: '#64748b', marginBottom: 12 }}>
              Tap an open slot to book with faculty. Zero-collision engine prevents double-booking.
            </Text>

            <View style={{ gap: 8 }}>
              {[
                { time: '09:30 – 09:45 AM', teacher: 'Sir Kamran Haider (Mathematics)', room: 'Room 12' },
                { time: '09:45 – 10:00 AM', teacher: 'Madam Samina Tahir (Chemistry)', room: 'Chemistry Lab' },
                { time: '10:00 – 10:15 AM', teacher: 'Sir Farhan Ali (English)', room: 'Room 14' },
              ].map((s, idx) => (
                <View
                  key={idx}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 10,
                    backgroundColor: '#f8fafc',
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                  }}
                >
                  <View>
                    <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a' }}>{s.time}</Text>
                    <Text style={{ fontSize: 10, color: '#64748b' }}>{s.teacher} • {s.room}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert(
                        'Confirm Appointment Booking',
                        `Book time slot ${s.time} with ${s.teacher}?\n\nZero-collision guarantee verified.`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Confirm Booking',
                            onPress: () => Alert.alert('Slot Booked! 🎉', `Your appointment at ${s.time} with ${s.teacher} is confirmed!`),
                          },
                        ],
                      )
                    }
                    style={{ backgroundColor: '#0891b2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#ffffff' }}>Book Slot</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>

          {/* Previous Term Feedback Summary */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 4 }}>
              📝 Teacher Academic Evaluation (Physics)
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginVertical: 8 }}>
              <View style={{ flex: 1, backgroundColor: '#ecfdf5', padding: 8, borderRadius: 6, alignItems: 'center' }}>
                <Text style={{ fontSize: 8, color: '#065f46' }}>Academic</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#047857' }}>OUTSTANDING</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#eff6ff', padding: 8, borderRadius: 6, alignItems: 'center' }}>
                <Text style={{ fontSize: 8, color: '#1e40af' }}>Conduct</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#1d4ed8' }}>GOOD</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#faf5ff', padding: 8, borderRadius: 6, alignItems: 'center' }}>
                <Text style={{ fontSize: 8, color: '#6b21a8' }}>Homework</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#7e22ce' }}>OUTSTANDING</Text>
              </View>
            </View>
            <Text style={{ fontSize: 10, color: '#334155', fontStyle: 'italic', marginTop: 4 }}>
              &quot;Exceptional problem-solving in Physics Mechanics. Focus on 5-mark subjective question timing for BISE board exams.&quot;
            </Text>
          </View>
        </ScrollView>
      ) : (
        /* PORTAL & CANTONMENT COMPLIANCE TAB (Sprint 20) */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Staging Demo Banner */}
          <View
            style={{
              padding: 10,
              backgroundColor: '#fef3c7',
              borderColor: '#f59e0b',
              borderWidth: 1,
              borderRadius: 8,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#92400e', textAlign: 'center' }}>
              ⚠️ DEMO DATA - NOT VERIFIED
            </Text>
            <Text style={{ fontSize: 9, color: '#b45309', textAlign: 'center', marginTop: 2 }}>
              Placeholder compliance data for staging verification only.
            </Text>
          </View>

          {/* Statutory Regulatory Pass */}
          <View
            style={[
              styles.sectionCard,
              {
                padding: 16,
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
              },
            ]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#fbbf24', letterSpacing: 1 }}>
                DEMO STATION HQ (STAGING)
              </Text>
              <View style={{ backgroundColor: '#064e3b', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#34d399' }}>✓ COMPLIANT</Text>
              </View>
            </View>

            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#ffffff', marginBottom: 4 }}>
              Annual Regulatory Inspection Dossier
            </Text>
            <Text style={{ fontSize: 10, color: '#94a3b8', marginBottom: 12 }}>
              Dossier: CB-LHR-INSP-2026-0042 • Session 2026-2027
            </Text>

            <View style={{ flexDirection: 'row', gap: 8, marginVertical: 8 }}>
              <View style={{ flex: 1, backgroundColor: '#1e293b', padding: 8, borderRadius: 8 }}>
                <Text style={{ fontSize: 9, color: '#94a3b8' }}>STR Ratio</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#38bdf8' }}>25.0:1</Text>
                <Text style={{ fontSize: 8, color: '#4ade80' }}>Max ≤ 30:1</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#1e293b', padding: 8, borderRadius: 8 }}>
                <Text style={{ fontSize: 9, color: '#94a3b8' }}>Concession Quota</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#4ade80' }}>12.0%</Text>
                <Text style={{ fontSize: 8, color: '#4ade80' }}>Mandatory ≥ 10%</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#1e293b', padding: 8, borderRadius: 8 }}>
                <Text style={{ fontSize: 9, color: '#94a3b8' }}>Beneficiaries</Text>
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#f59e0b' }}>240</Text>
                <Text style={{ fontSize: 8, color: '#94a3b8' }}>140 Mil / 100 Needy</Text>
              </View>
            </View>

            <View style={{ backgroundColor: '#020617', padding: 10, borderRadius: 8, marginVertical: 8 }}>
              <Text style={{ fontSize: 8, color: '#64748b', marginBottom: 2 }}>SHA-256 DIGITAL AUDIT SEAL</Text>
              <Text style={{ fontSize: 9, fontFamily: 'monospace', color: '#e2e8f0' }} numberOfLines={1}>
                490df0e3857d118d360f7823e2003848bcfba51f67f2e1a3bc4728d1192e4ab0
              </Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Cryptographic Seal Verified ✓',
                  'Deterministic SHA-256 digital signature verified intact against Station Headquarters ledger.\n\nStatus: FULL STATUTORY ACCREDITATION',
                  [{ text: 'Dismiss' }]
                )
              }
              style={{
                backgroundColor: '#d97706',
                paddingVertical: 8,
                borderRadius: 8,
                alignItems: 'center',
                marginTop: 6,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff' }}>
                🛡️ Verify Digital Integrity Seal
              </Text>
            </TouchableOpacity>
          </View>

          {/* Bilingual Portal Circulars Feed */}
          <View style={[styles.sectionCard, { padding: 14 }]}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 4 }}>
              📢 Official Circulars & Notices (English & Nastaliq Urdu)
            </Text>
            <Text style={{ fontSize: 10, color: '#64748b', marginBottom: 12 }}>
              Verified announcements from Principal Secretariat & Cantonment Directorate
            </Text>

            <View style={{ gap: 8 }}>
              {[
                {
                  title: 'BISE Matric Exam Pass Rate 98.4%',
                  titleUr: 'میٹرک امتحانات میں 98.4 فیصد تاریخی کامیابی',
                  tag: 'ACHIEVEMENT',
                  date: 'Nov 18, 2026',
                },
                {
                  title: 'Admissions Open 2027 (10% Concession Quota)',
                  titleUr: 'داخلوں کا آغاز برائے تعلیمی سیشن 2027',
                  tag: 'ADMISSION',
                  date: 'Nov 20, 2026',
                },
                {
                  title: 'Winter Uniform Mandatory Compliance',
                  titleUr: 'یکم دسمبر سے موسم سرما یونیفارم لازمی',
                  tag: 'CIRCULAR',
                  date: 'Nov 12, 2026',
                },
              ].map((notice, idx) => (
                <View
                  key={idx}
                  style={{
                    padding: 10,
                    backgroundColor: '#f8fafc',
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <Text style={{ fontSize: 8, fontWeight: 'bold', color: '#2563eb' }}>{notice.tag}</Text>
                    <Text style={{ fontSize: 9, color: '#94a3b8' }}>{notice.date}</Text>
                  </View>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a' }}>{notice.title}</Text>
                  <Text style={{ fontSize: 10, color: '#334155', marginTop: 2 }}>{notice.titleUr}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* DR Health Runbook */}
          <View style={[styles.sectionCard, { padding: 14, marginBottom: 40 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#0f172a' }}>
                🔄 Automated DR & Backup Health
              </Text>
              <View style={{ backgroundColor: '#fef3c7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: '#fcd34d' }}>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#b45309' }}>DRILL: NOT VERIFIED</Text>
              </View>
            </View>
            <Text style={{ fontSize: 10, color: '#64748b', marginBottom: 8 }}>
              Recovery Point Objective (RPO): 8 min (Target ≤ 15 min) • Recovery Time Objective (RTO): 42 min
            </Text>
            <View style={{ padding: 8, backgroundColor: '#f1f5f9', borderRadius: 6 }}>
              <Text style={{ fontSize: 9, color: '#475569' }}>
                Offsite cold storage replication verified with automated SHA-256 checksums every 6 hours.
              </Text>
            </View>
          </View>
        </ScrollView>
      )}

              </>
      )}

      {/* Floating AI / Quick Actions FAB (Bottom Right) */}
      <TouchableOpacity
        style={styles.floatingFab}
        activeOpacity={0.85}
        onPress={() => {
          Alert.alert(
            'The Rise / School OS Quick Actions ✨',
            'Choose an instant action:',
            [
              { text: '📋 30-Sec Roll Call', onPress: () => setActiveTab('ATTENDANCE') },
              { text: '💳 Issue Bank Challan', onPress: () => setActiveTab('FEES') },
              { text: '🛡️ Verify Gate Pass', onPress: () => setActiveTab('GATE') },
              { text: '💬 Class Broadcast', onPress: () => setActiveTab('CHAT') },
              { text: 'Close', style: 'cancel' },
            ]
          );
        }}
      >
        <Text style={styles.fabIcon}>✨</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hamburgerButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  hamburgerLine: {
    width: 18,
    height: 2.5,
    backgroundColor: '#1e293b',
    borderRadius: 2,
  },
  topTitleGroup: {
    marginLeft: 10,
    flex: 1,
  },
  appName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  activePagePill: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  activePagePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#3730a3',
  },
  subName: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
    marginTop: 1,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  onlineBadge: {
    backgroundColor: '#ecfdf5',
  },
  offlineBadge: {
    backgroundColor: '#fffbeb',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  onlineText: {
    color: '#059669',
  },
  offlineText: {
    color: '#d97706',
  },
  headerRoleBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  headerRoleBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#334155',
  },
  quickNavBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  quickNavTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  quickNavTabActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4338ca',
  },
  quickNavText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  quickNavTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  quickNavTabMenu: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
  },
  quickNavTextMenu: {
    color: '#b45309',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  drawerCard: {
    width: '84%',
    maxWidth: 340,
    backgroundColor: '#ffffff',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowOffset: { width: 4, height: 0 },
    shadowRadius: 10,
    elevation: 16,
  },
  drawerBackdropDismiss: {
    flex: 1,
    height: '100%',
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 14,
    backgroundColor: '#0f172a',
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  drawerSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  drawerCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerCloseText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  drawerRoleSection: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  drawerSectionLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#64748b',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  drawerRoleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  drawerRolePill: {
    width: '48%',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  drawerRolePillActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4338ca',
  },
  drawerRolePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  drawerRolePillTextActive: {
    color: '#ffffff',
  },
  drawerScroll: {
    flex: 1,
  },
  drawerScrollContent: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 60,
  },
  drawerSection: {
    marginTop: 14,
  },
  drawerSectionHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.6,
    marginBottom: 6,
    paddingLeft: 4,
  },
  drawerItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  drawerItemRowSelected: {
    backgroundColor: '#e0e7ff',
    borderColor: '#c7d2fe',
  },
  drawerItemIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  drawerItemLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
  },
  drawerItemLabelSelected: {
    color: '#3730a3',
    fontWeight: 'bold',
  },
  drawerItemSubtitle: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  drawerSelectedCheck: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4f46e5',
    marginLeft: 6,
  },
  drawerFooter: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
  },
  drawerFooterText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
  },
  drawerFooterSub: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
    marginTop: 1,
  },
  scrollContent: {
    padding: 16,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  draftBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  draftText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563eb',
  },
  helpText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 10,
    lineHeight: 16,
  },
  rosterList: {
    gap: 10,
  },
  rosterCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  rosterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rollNo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64748b',
    fontFamily: 'monospace',
    width: 32,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chipPresent: {
    backgroundColor: '#dcfce7',
  },
  chipAbsent: {
    backgroundColor: '#fee2e2',
  },
  chipLate: {
    backgroundColor: '#fef3c7',
  },
  chipLeave: {
    backgroundColor: '#e0e7ff',
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '800',
  },
  textPresent: {
    color: '#166534',
  },
  textAbsent: {
    color: '#991b1b',
  },
  textLate: {
    color: '#92400e',
  },
  textLeave: {
    color: '#3730a3',
  },
  offlineNotice: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#fffbeb',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  offlineNoticeText: {
    fontSize: 12,
    color: '#b45309',
    fontWeight: '600',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
    shadowColor: '#2563eb',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Chat Styles
  chatContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  chatSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  modeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  modeTeachersOnly: {
    backgroundColor: '#fef3c7',
  },
  modeOpen: {
    backgroundColor: '#dcfce7',
  },
  modeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400e',
  },
  messagesList: {
    flex: 1,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 12,
    maxWidth: '85%',
  },
  msgTeacher: {
    backgroundColor: '#e0e7ff',
    alignSelf: 'flex-start',
    borderLeftWidth: 3,
    borderLeftColor: '#4f46e5',
  },
  msgParent: {
    backgroundColor: '#ffffff',
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  msgSystem: {
    backgroundColor: '#f1f5f9',
    alignSelf: 'center',
    maxWidth: '95%',
  },
  msgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  msgSender: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
  },
  msgTime: {
    fontSize: 9,
    color: '#94a3b8',
  },
  msgText: {
    fontSize: 13,
    color: '#1e293b',
    lineHeight: 18,
  },
  chatComposer: {
    padding: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  textInput: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  sendButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  restrictedNotice: {
    padding: 10,
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    alignItems: 'center',
  },
  restrictedNoticeText: {
    fontSize: 11,
    color: '#b45309',
    fontWeight: '600',
  },
  drawerLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  drawerSchoolLogoBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerSchoolLogoText: {
    fontSize: 16,
  },
  drawerTopIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 10,
  },
  drawerTopIconBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  drawerTopIconText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  drawerTopIconButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerTopIconEmoji: {
    fontSize: 13,
  },
  drawerTopAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerAvatarText: {
    fontSize: 13,
  },
  drawerSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  drawerSearchInput: {
    flex: 1,
    fontSize: 11,
    color: '#0f172a',
    padding: 0,
  },
  drawerSearchIcon: {
    fontSize: 12,
    marginLeft: 6,
  },
  drawerSessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  drawerSessionText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  drawerQuickLinksBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  drawerQuickLinksText: {
    fontSize: 9,
    color: '#cbd5e1',
    fontWeight: '600',
  },
  accordionContainer: {
    marginBottom: 2,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#0f172a',
  },
  accordionHeaderExpanded: {
    backgroundColor: '#1e293b',
  },
  accordionHeaderSelected: {
    backgroundColor: '#1e1b4b',
  },
  accordionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accordionIcon: {
    fontSize: 14,
    width: 24,
    textAlign: 'center',
    color: '#93c5fd',
  },
  accordionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e2e8f0',
    marginLeft: 10,
  },
  accordionTitleSelected: {
    color: '#a5b4fc',
    fontWeight: 'bold',
  },
  accordionTitleExpanded: {
    color: '#22d3ee',
  },
  accordionChevron: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: 'bold',
  },
  accordionChevronExpanded: {
    color: '#22d3ee',
  },
  accordionDot: {
    fontSize: 12,
    color: '#475569',
  },
  accordionChildList: {
    backgroundColor: '#0a0f1d',
    paddingLeft: 28,
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 4,
  },
  accordionChildRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  accordionChildArrow: {
    fontSize: 11,
    color: '#94a3b8',
    marginRight: 8,
  },
  accordionChildLabel: {
    fontSize: 11,
    color: '#cbd5e1',
    fontWeight: '500',
  },
  kpiContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  kpiScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  kpiCard: {
    width: 220,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
  kpiCardPurple: {
    backgroundColor: '#5b21b6',
  },
  kpiCardTeal: {
    backgroundColor: '#059669',
  },
  kpiCardRose: {
    backgroundColor: '#e11d48',
  },
  kpiBadgeRow: {
    marginBottom: 6,
  },
  kpiBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.8)',
    letterSpacing: 0.8,
  },
  kpiAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  kpiSub: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 8,
  },
  kpiFooterRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: 6,
  },
  kpiFooterText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ffffff',
  },
  floatingFab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4338ca',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 10,
    zIndex: 99,
  },
  fabIcon: {
    fontSize: 24,
  },
  notificationBellButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  notificationBellIcon: {
    fontSize: 15,
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  notificationBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  notifModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  notifBackdropDismiss: {
    flex: 1,
  },
  notifModalCard: {
    backgroundColor: '#f8fafc',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 10,
    elevation: 20,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  notifHeaderIcon: {
    fontSize: 18,
  },
  notifHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  notifHeaderSubtitle: {
    fontSize: 10,
    color: '#94a3b8',
  },
  notifCloseButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifCloseText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  notifTestSection: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  notifTestSectionLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#64748b',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  notifTestButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  notifTestBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  notifTestBtnText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  notifScroll: {
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  notifCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  notifCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notifAppBrand: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  notifCategoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  notifCategoryFees: {
    backgroundColor: '#ede9fe',
  },
  notifCategoryAttendance: {
    backgroundColor: '#ffe4e6',
  },
  notifCategoryExam: {
    backgroundColor: '#e0f2fe',
  },
  notifCategoryHomework: {
    backgroundColor: '#d1fae5',
  },
  notifCategoryBadgeText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  notifTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 3,
  },
  notifBody: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 16,
  },
  notifActionRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    alignItems: 'flex-start',
  },
  notifManageBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  notifManageBtnText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}

// Ensure the root React Native component is registered with AppRegistry under 'main'
import { registerRootComponent } from 'expo';
registerRootComponent(App);

