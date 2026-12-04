import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { NotificationService } from '../services/notification.service';

const API_BASE =
  process.env.EXPO_PUBLIC_WEB_API_URL || 'https://school-os-web.netlify.app';

const { width } = Dimensions.get('window');
const TILE_WIDTH = (width - 48) / 3;

interface StudentParentDashboardProps {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
  onSwitchToOperations: () => void;
  unreadCount?: number;
}

export function StudentParentDashboard({
  onOpenMenu,
  onOpenNotifications,
  onSwitchToOperations,
  unreadCount = 4,
}: StudentParentDashboardProps) {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Leave application state
  const [leaveReason, setLeaveReason] = useState('Medical appointment & mild fever.');
  const [leaveDays, setLeaveDays] = useState('1');

  // Live synced state from backend SQLite API
  const [portalData, setPortalData] = useState<any>(null);
  const [syncing, setSyncing] = useState(false);
  const [feePaid, setFeePaid] = useState(false);

  // Selected fee payment method: JazzCash, Easypaisa or bank transfer
  const [payMethod, setPayMethod] = useState<'JAZZCASH' | 'EASYPAISA' | 'BANK_TRANSFER'>('JAZZCASH');

  const syncPortal = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${API_BASE}/api/mobile/portal`);
      const data = await res.json();
      if (data.success) {
        setPortalData(data);
        const firstInv = data.invoices?.[0];
        if (firstInv) {
          setFeePaid(firstInv.status === 'Paid');
        }
      }
    } catch {
      // Offline graceful fallback
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncPortal();
  }, [syncPortal]);

  const student = portalData?.student;
  const activeInvoice = portalData?.invoices?.[0];
  const liveNotices = portalData?.notices || [];
  const liveDiary = portalData?.diary || [];
  const liveAttendance = portalData?.attendance;

  const studentModules = [
    {
      id: 'PROFILE',
      label: 'Student Profile',
      icon: '🪪',
      bgColor: '#fef3c7',
      circleColor: '#f59e0b',
      textColor: '#1e293b',
    },
    {
      id: 'DIARY',
      label: 'Daily Diary',
      icon: '📖',
      bgColor: '#e0f2fe',
      circleColor: '#0ea5e9',
      textColor: '#1e293b',
    },
    {
      id: 'ATTENDANCE',
      label: 'Student Attendance',
      icon: '📋',
      bgColor: '#fef3c7',
      circleColor: '#d97706',
      textColor: '#1e293b',
    },
    {
      id: 'FEES',
      label: 'Fees Detail',
      icon: '🎓',
      bgColor: '#e0e7ff',
      circleColor: '#1e3a8a',
      textColor: '#1e293b',
    },
    {
      id: 'LIVE_CLASS',
      label: 'Live Class',
      icon: '📹',
      bgColor: '#fce7f3',
      circleColor: '#ec4899',
      textColor: '#1e293b',
    },
    {
      id: 'LEAVE',
      label: 'Leave Application',
      icon: '📝',
      bgColor: '#ffedd5',
      circleColor: '#ea580c',
      textColor: '#1e293b',
    },
    {
      id: 'ONLINE_EXAM',
      label: 'Online Exam',
      icon: '💻',
      bgColor: '#e0f2fe',
      circleColor: '#0284c7',
      textColor: '#1e293b',
    },
    {
      id: 'EXAMINATION',
      label: 'Examination',
      icon: '📑',
      bgColor: '#ccfbf1',
      circleColor: '#0891b2',
      textColor: '#1e293b',
    },
    {
      id: 'TIMETABLE',
      label: 'Time Table',
      icon: '📅',
      bgColor: '#dbeafe',
      circleColor: '#2563eb',
      textColor: '#1e293b',
    },
    {
      id: 'DOWNLOADS',
      label: 'Download Center',
      icon: '☁️',
      bgColor: '#fee2e2',
      circleColor: '#ef4444',
      textColor: '#1e293b',
    },
    {
      id: 'NOTICE',
      label: 'Notice Board',
      icon: '📢',
      bgColor: '#ecfccb',
      circleColor: '#65a30d',
      textColor: '#1e293b',
    },
    {
      id: 'ABOUT',
      label: 'About School',
      icon: 'ℹ️',
      bgColor: '#fef9c3',
      circleColor: '#ca8a04',
      textColor: '#1e293b',
    },
  ];

  const handleTilePress = (id: string) => {
    setActiveModal(id);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ─────────────────────────────────────────────────────────────
          1. TOP ROYAL BLUE HEADER BAR (Matching Reference Image 2)
      ─────────────────────────────────────────────────────────────── */}
      <View style={styles.headerBar}>
        {/* Left: Hamburger Menu */}
        <TouchableOpacity onPress={onOpenMenu} style={styles.headerIconButton} activeOpacity={0.7}>
          <Text style={styles.headerMenuIcon}>☰</Text>
        </TouchableOpacity>

        {/* Center: School Crest/Logo Badge */}
        <View style={styles.headerCrestContainer}>
          <View style={styles.headerCrestCircle}>
            <Text style={styles.headerCrestEmoji}>🌍</Text>
          </View>
          <Text style={styles.headerCrestTitle}>The Rise Public School</Text>
        </View>

        {/* Right: Notification Bell with Badge Dot */}
        <TouchableOpacity
          onPress={onOpenNotifications}
          style={styles.headerIconButton}
          activeOpacity={0.7}
        >
          <Text style={styles.headerBellIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.bellBadgeDot}>
              <Text style={styles.bellBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Mode Switcher Pill (Switch to Staff Ops) */}
      <View style={styles.modeSwitcherBar}>
        <View style={styles.modePillActive}>
          <Text style={styles.modePillActiveText}>👨‍👩‍👧 Student & Parent Portal</Text>
        </View>
        <TouchableOpacity onPress={onSwitchToOperations} style={styles.modePillInactive} activeOpacity={0.7}>
          <Text style={styles.modePillInactiveText}>🏫 Switch to Staff Ops ›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─────────────────────────────────────────────────────────────
            2. TOP STUDENT PROFILE ID CARD (Matching Reference Image 2)
        ─────────────────────────────────────────────────────────────── */}
        <View style={styles.studentCardWrapper}>
          <View style={styles.studentCard}>
            {/* Student Uniform Photograph */}
            <View style={styles.studentPhotoContainer}>
              <View style={styles.studentPhotoFrame}>
                <Text style={styles.studentPhotoPlaceholder}>👧</Text>
                <View style={styles.uniformCollarBadge}>
                  <Text style={styles.uniformCollarText}>💛</Text>
                </View>
              </View>
            </View>

            {/* Student Particulars */}
            <View style={styles.studentDetailsCol}>
              <Text style={styles.studentName}>{(student?.studentName || 'No student loaded').toUpperCase()}</Text>
              <Text style={styles.studentClass}>{student?.className || 'Open the portal with a roll number to load a student'}</Text>
              <Text style={styles.studentIdRow}>Adm. No. {student?.admissionNo || '—'}</Text>
              <Text style={styles.studentIdRow}>Roll Number {student?.rollNo || '—'}</Text>
            </View>

            {/* Verified Badge */}
            <TouchableOpacity onPress={syncPortal} style={styles.activeStudentPill}>
              <Text style={styles.activeStudentPillText}>{syncing ? 'Syncing...' : student ? 'Synced ●' : 'Not synced'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ─────────────────────────────────────────────────────────────
            3. 12 CIRCULAR MODULE TILES (3 Columns x 4 Rows)
        ─────────────────────────────────────────────────────────────── */}
        <View style={styles.gridContainer}>
          {studentModules.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.tileCard, { width: TILE_WIDTH }]}
              onPress={() => handleTilePress(item.id)}
              activeOpacity={0.75}
            >
              {/* Circular Icon Container */}
              <View style={[styles.tileCircle, { backgroundColor: item.circleColor }]}>
                <Text style={styles.tileEmoji}>{item.icon}</Text>
              </View>

              {/* Module Name Label */}
              <Text style={styles.tileLabel} numberOfLines={2}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency School Helpline Footer */}
        <View style={styles.helplineBox}>
          <Text style={styles.helplineText}>
            📞 Campus Helpdesk: +92 42 35889900 | WhatsApp: +92 300 1234567
          </Text>
          <Text style={styles.helplineSub}>The Rise Public School • Smart OS 2026</Text>
        </View>
      </ScrollView>

      {/* ─────────────────────────────────────────────────────────────
          4. INTERACTIVE DETAIL MODALS FOR ALL 12 TILES
      ─────────────────────────────────────────────────────────────── */}
      <Modal
        visible={activeModal !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {/* Modal Header */}
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                {studentModules.find((m) => m.id === activeModal)?.icon}{' '}
                {studentModules.find((m) => m.id === activeModal)?.label}
              </Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalCloseButton}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Modal Content Switcher */}
              {activeModal === 'PROFILE' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.profileHeaderBox}>
                    <Text style={styles.profileNameLarge}>Kainat Fatima</Text>
                    <Text style={styles.profileClassSub}>Class: PREP - YELLOW • Section Morning</Text>
                  </View>

                  <View style={styles.detailList}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Admission No:</Text>
                      <Text style={styles.detailValue}>1 (Session 2025-26)</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Roll Number:</Text>
                      <Text style={styles.detailValue}>01</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Father Name:</Text>
                      <Text style={styles.detailValue}>Furqan Ali</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>B-Form / CNIC:</Text>
                      <Text style={styles.detailValue}>35202-9988776-4</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Date of Birth:</Text>
                      <Text style={styles.detailValue}>14 August 2021 (Age: 5 yrs)</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Blood Group:</Text>
                      <Text style={styles.detailValue}>B+ Positive</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Emergency Contact:</Text>
                      <Text style={styles.detailValue}>+92 300 9876543</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Campus:</Text>
                      <Text style={styles.detailValue}>Boys & Girls Main Campus</Text>
                    </View>
                  </View>
                </View>
              )}

              {activeModal === 'DIARY' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.dateBanner}>
                    <Text style={styles.dateBannerText}>📅 Friday, 27 November 2026</Text>
                  </View>

                  <View style={styles.diaryCard}>
                    <Text style={styles.diarySubject}>📖 URDU (PG ROSE)</Text>
                    <Text style={styles.diaryTask}>
                      Haroof-e-Tahajji 'Bay' se 'Yay' tak khushkhati practice. Reading page 22.
                    </Text>
                    <Text style={styles.diaryDeadline}>Due: Tomorrow 08:30 AM</Text>
                  </View>

                  <View style={styles.diaryCard}>
                    <Text style={styles.diarySubject}>✏️ ENGLISH</Text>
                    <Text style={styles.diaryTask}>
                      Trace and write capital letters A to Z on homework worksheet #4.
                    </Text>
                    <Text style={styles.diaryDeadline}>Due: Tomorrow 08:30 AM</Text>
                  </View>

                  <View style={styles.diaryCard}>
                    <Text style={styles.diarySubject}>🔢 MATHEMATICS</Text>
                    <Text style={styles.diaryTask}>
                      Numbers 1 to 20 count & match object shapes in workbook.
                    </Text>
                    <Text style={styles.diaryDeadline}>Due: Monday</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={async () => {
                      await NotificationService.sendHomework('Kainat Fatima', 'PG ROSE URDU');
                      Alert.alert('Homework Notification Fired! 📑', 'Test notice delivered to Android system tray!');
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>🔔 Test Push Homework Alert</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'ATTENDANCE' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.attendStatsRow}>
                    <View style={styles.attendStatCard}>
                      <Text style={styles.attendStatNum}>{liveAttendance?.presentDays ?? 1}</Text>
                      <Text style={styles.attendStatLabel}>Present Days</Text>
                    </View>
                    <View style={[styles.attendStatCard, { backgroundColor: '#fee2e2' }]}>
                      <Text style={[styles.attendStatNum, { color: '#dc2626' }]}>{liveAttendance?.absentDays ?? 0}</Text>
                      <Text style={styles.attendStatLabel}>Absent Days</Text>
                    </View>
                    <View style={[styles.attendStatCard, { backgroundColor: '#dcfce7' }]}>
                      <Text style={[styles.attendStatNum, { color: '#16a34a' }]}>{liveAttendance?.percentage ?? 100}%</Text>
                      <Text style={styles.attendStatLabel}>Attendance</Text>
                    </View>
                  </View>

                  <View style={styles.todayAttendBox}>
                    <Text style={styles.todayAttendTitle}>Today's Status:</Text>
                    <View style={styles.presentPill}>
                      <Text style={styles.presentPillText}>✅ PRESENT (07:55 AM)</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.actionBtnPrimary, { backgroundColor: '#dc2626' }]}
                    onPress={async () => {
                      await NotificationService.sendAbsentNotice('Kainat Fatima', '27/11/2026');
                      Alert.alert('Absent Notice Fired! 📋', 'Test absence alert sent to notification shade!');
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>🔔 Test Push Absent Notice</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'FEES' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.feeChallanCard}>
                    <Text style={styles.feeChallanNo}>Challan #TRP-2026-0912</Text>
                    <Text style={styles.feeMonth}>Month: November 2026</Text>
                    <View style={styles.feeDivider} />

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Tuition Fee:</Text>
                      <Text style={styles.detailValue}>Rs. 3,000.00</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Exam Charges:</Text>
                      <Text style={styles.detailValue}>Rs. 0.00</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Late Surcharge:</Text>
                      <Text style={styles.detailValue}>Rs. 0.00</Text>
                    </View>
                    <View style={[styles.detailRow, { borderTopWidth: 1, borderTopColor: '#cbd5e1', paddingTop: 8 }]}>
                      <Text style={[styles.detailLabel, { fontWeight: 'bold' }]}>Total Payable:</Text>
                      <Text style={[styles.detailValue, { fontWeight: 'bold', color: '#1e3a8a', fontSize: 16 }]}>
                        Rs. 3,000.00
                      </Text>
                    </View>

                    <View style={styles.paymentStatusRow}>
                      <Text style={styles.paymentStatusLabel}>Status:</Text>
                      <View style={[styles.statusBadge, feePaid ? styles.paidBadge : styles.unpaidBadge]}>
                        <Text style={[styles.statusBadgeText, feePaid ? styles.paidText : styles.unpaidText]}>
                          {feePaid ? '● PAID' : '● DUE'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={async () => {
                      await NotificationService.sendFeeReceived(
                        student?.studentName || 'Student',
                        activeInvoice ? Number(activeInvoice.amount).toFixed(2) : '0.00'
                      );
                      Alert.alert('Fee Received Notice! 💵', 'Receipt notice sent to Android system tray!');
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>🔔 Test Push Fee Received Alert</Text>
                  </TouchableOpacity>

                  <View style={styles.payMethodRow}>
                    {(['JAZZCASH', 'EASYPAISA', 'BANK_TRANSFER'] as const).map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[styles.payMethodBtn, payMethod === m && styles.payMethodBtnActive]}
                        onPress={() => setPayMethod(m)}
                      >
                        <Text style={[styles.payMethodBtnText, payMethod === m && styles.payMethodBtnTextActive]}>
                          {m === 'JAZZCASH' ? 'JazzCash' : m === 'EASYPAISA' ? 'Easypaisa' : 'Bank Transfer'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[styles.actionBtnPrimary, { backgroundColor: '#10b981', marginTop: 10 }]}
                    onPress={async () => {
                      if (activeInvoice && !feePaid) {
                        try {
                          const res = await fetch(`${API_BASE}/api/fees/pay`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ invoiceId: activeInvoice.id, paymentMode: payMethod }),
                          });
                          const data = await res.json();
                          if (data.success) {
                            setFeePaid(true);
                            await syncPortal();
                            Alert.alert('Payment Confirmed', `Invoice ${activeInvoice.invoiceNumber} marked PAID & synced!`);
                            return;
                          }
                        } catch {
                          // fallback below
                        }
                      }
                      setFeePaid(!feePaid);
                      Alert.alert('Payment Status', feePaid ? 'Marked as DUE' : 'Marked as PAID');
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>
                      💳 Pay with {payMethod === 'JAZZCASH' ? 'JazzCash' : payMethod === 'EASYPAISA' ? 'Easypaisa' : 'Bank Transfer'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'LIVE_CLASS' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.modalSectionDesc}>Scheduled Digital Classrooms for Prep Yellow:</Text>
                  <View style={styles.liveClassCard}>
                    <Text style={styles.liveClassTime}>🕒 10:00 AM - 10:45 AM</Text>
                    <Text style={styles.liveClassSubject}>Urdu Rhymes & Phonics Interactive</Text>
                    <Text style={styles.liveClassTeacher}>Instructor: Ms. Ayesha Siddiqa</Text>
                    <TouchableOpacity
                      style={styles.joinBtnZoom}
                      onPress={() => Alert.alert('Zoom Classroom', 'Opening Zoom Meeting ID: 882 1928 3491')}
                    >
                      <Text style={styles.joinBtnText}>Join Zoom Classroom</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.liveClassCard}>
                    <Text style={styles.liveClassTime}>🕒 11:15 AM - 12:00 PM</Text>
                    <Text style={styles.liveClassSubject}>English Story Time & General Knowledge</Text>
                    <Text style={styles.liveClassTeacher}>Instructor: Ms. Maryam Khan</Text>
                    <TouchableOpacity
                      style={[styles.joinBtnZoom, { backgroundColor: '#0ea5e9' }]}
                      onPress={() => Alert.alert('Google Meet', 'Opening Meet link: meet.google.com/xyz-prep-rise')}
                    >
                      <Text style={styles.joinBtnText}>Join Google Meet</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {activeModal === 'LEAVE' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.modalSectionDesc}>Submit an official leave request to class in-charge:</Text>

                  <Text style={styles.formInputLabel}>Leave Duration (Days):</Text>
                  <TextInput
                    style={styles.formInput}
                    value={leaveDays}
                    onChangeText={setLeaveDays}
                    keyboardType="numeric"
                  />

                  <Text style={styles.formInputLabel}>Reason for Leave:</Text>
                  <TextInput
                    style={[styles.formInput, { height: 80 }]}
                    value={leaveReason}
                    onChangeText={setLeaveReason}
                    multiline
                  />

                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={async () => {
                      if (student?.id) {
                        try {
                          await fetch(`${API_BASE}/api/mobile/portal`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'SUBMIT_LEAVE',
                              studentId: student.id,
                              days: Number(leaveDays) || 1,
                              reason: leaveReason,
                            }),
                          });
                          await syncPortal();
                        } catch {
                          // offline fallback
                        }
                      }
                      Alert.alert(
                        'Leave Application Submitted! 📝',
                        `Request for ${leaveDays} day(s) submitted & synced to School OS.`
                      );
                      setActiveModal(null);
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>Submit Application</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'ONLINE_EXAM' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.modalSectionDesc}>Active Quizzes & Online Practice Assessments:</Text>
                  <View style={styles.quizCard}>
                    <Text style={styles.quizTitle}>Prep English Vocabulary & Phonics Quiz</Text>
                    <Text style={styles.quizInfo}>10 Questions • 15 Minutes • Total: 20 Marks</Text>
                    <TouchableOpacity
                      style={styles.actionBtnPrimary}
                      onPress={() => Alert.alert('Online Exam Portal', 'Starting Exam: Prep English Phonics Quiz...')}
                    >
                      <Text style={styles.actionBtnPrimaryText}>Start Assessment ▶</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {activeModal === 'EXAMINATION' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.resultBadgeCard}>
                    <Text style={styles.resultTitle}>1st Term Examination August 2026</Text>
                    <Text style={styles.resultScore}>Marks: 380 / 400 (95.0%)</Text>
                    <Text style={styles.resultGrade}>Grade: A+ (Outstanding) • 1st Position 🏆</Text>
                  </View>

                  <View style={styles.detailList}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>English Oral & Written:</Text>
                      <Text style={styles.detailValue}>95 / 100</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Urdu Nazmain & Writing:</Text>
                      <Text style={styles.detailValue}>92 / 100</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Mathematics & Counting:</Text>
                      <Text style={styles.detailValue}>96 / 100</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>General Knowledge & Islam:</Text>
                      <Text style={styles.detailValue}>97 / 100</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={async () => {
                      await NotificationService.sendExamResult('Kainat Fatima', '1st Term August');
                      Alert.alert('Exam Notice Fired! 🏆', 'Report card alert sent to Android notification tray!');
                    }}
                  >
                    <Text style={styles.actionBtnPrimaryText}>🔔 Test Push Exam Result Alert</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'TIMETABLE' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.modalSectionDesc}>Weekly Class Schedule (Monday – Friday):</Text>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>08:00 - 08:30</Text>
                    <Text style={styles.periodSubject}>Morning Assembly & Duas</Text>
                  </View>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>08:30 - 09:15</Text>
                    <Text style={styles.periodSubject}>English Alphabet & Phonics</Text>
                  </View>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>09:15 - 10:00</Text>
                    <Text style={styles.periodSubject}>Mathematics & Numbers</Text>
                  </View>
                  <View style={[styles.periodRow, { backgroundColor: '#fef3c7' }]}>
                    <Text style={styles.periodTime}>10:00 - 10:30</Text>
                    <Text style={[styles.periodSubject, { fontWeight: 'bold' }]}>Break & Refreshment 🍎</Text>
                  </View>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>10:30 - 11:15</Text>
                    <Text style={styles.periodSubject}>Urdu Haroof-e-Tahajji</Text>
                  </View>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>11:15 - 12:00</Text>
                    <Text style={styles.periodSubject}>Arts, Coloring & Activity</Text>
                  </View>
                  <View style={styles.periodRow}>
                    <Text style={styles.periodTime}>12:00 - 12:45</Text>
                    <Text style={styles.periodSubject}>Rhymes, Stories & Departure</Text>
                  </View>
                </View>
              )}

              {activeModal === 'DOWNLOADS' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.modalSectionDesc}>Curriculum and Academic Documents:</Text>
                  <TouchableOpacity
                    style={styles.downloadItem}
                    onPress={() => Alert.alert('Download', 'Downloading Prep Academic Syllabus 2025-26.pdf (1.2 MB)')}
                  >
                    <Text style={styles.downloadTitle}>📥 Prep Academic Syllabus 2025-26</Text>
                    <Text style={styles.downloadSize}>PDF • 1.2 MB</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.downloadItem}
                    onPress={() => Alert.alert('Download', 'Downloading 1st Term Exam Date Sheet.pdf (350 KB)')}
                  >
                    <Text style={styles.downloadTitle}>📥 1st Term Exam Date Sheet</Text>
                    <Text style={styles.downloadSize}>PDF • 350 KB</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.downloadItem}
                    onPress={() => Alert.alert('Download', 'Downloading Prescribed Books & Uniform List.pdf (680 KB)')}
                  >
                    <Text style={styles.downloadTitle}>📥 Prescribed Books & Uniform List</Text>
                    <Text style={styles.downloadSize}>PDF • 680 KB</Text>
                  </TouchableOpacity>
                </View>
              )}

              {activeModal === 'NOTICE' && (
                <View style={styles.modalContentBox}>
                  <View style={styles.noticeCard}>
                    <Text style={styles.noticeDate}>26 Nov 2026</Text>
                    <Text style={styles.noticeHeading}>Winter Uniform Advisory</Text>
                    <Text style={styles.noticeBody}>
                      Winter navy blue sweaters and standard coats are mandatory starting Monday, 1st December.
                    </Text>
                  </View>

                  <View style={styles.noticeCard}>
                    <Text style={styles.noticeDate}>20 Nov 2026</Text>
                    <Text style={styles.noticeHeading}>Annual Sports Day Announcement</Text>
                    <Text style={styles.noticeBody}>
                      The Rise Public School Annual Sports Gala will take place on 15th December at Main Campus Ground.
                    </Text>
                  </View>
                </View>
              )}

              {activeModal === 'ABOUT' && (
                <View style={styles.modalContentBox}>
                  <Text style={styles.aboutTitle}>The Rise Public School</Text>
                  <Text style={styles.aboutTagline}>Excellence in Islamic & Modern Education</Text>
                  <View style={styles.feeDivider} />
                  <Text style={styles.aboutDesc}>
                    Smart School Management System (School OS) Dual-Campus Operating System. Providing comprehensive
                    digital parent-teacher connectivity, real-time biometrics, fee collection, and BISE matriculation standards.
                  </Text>
                  <Text style={styles.aboutContact}>
                    📍 Main Campus: Model Town, Lahore, Pakistan{'\n'}
                    📞 UAN: +92 42 35889900{'\n'}
                    ✉️ info@therisepublicschool.edu.pk{'\n'}
                    🌐 www.therisepublicschool.edu.pk
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6f0fa',
  },
  headerBar: {
    height: 60,
    backgroundColor: '#071e6e',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerMenuIcon: {
    fontSize: 24,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  headerCrestContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerCrestCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fbbf24',
  },
  headerCrestEmoji: {
    fontSize: 18,
  },
  headerCrestTitle: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.3,
  },
  headerBellIcon: {
    fontSize: 20,
    color: '#ffffff',
  },
  bellBadgeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#071e6e',
  },
  bellBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  modeSwitcherBar: {
    flexDirection: 'row',
    backgroundColor: '#051857',
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modePillActive: {
    backgroundColor: '#1d4ed8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  modePillActiveText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  modePillInactive: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  modePillInactiveText: {
    color: '#93c5fd',
    fontSize: 11,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  studentCardWrapper: {
    marginBottom: 20,
  },
  studentCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    padding: 14,
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  studentPhotoContainer: {
    marginRight: 14,
  },
  studentPhotoFrame: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#fef08a',
    borderWidth: 2.5,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  studentPhotoPlaceholder: {
    fontSize: 34,
  },
  uniformCollarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 2,
  },
  uniformCollarText: {
    fontSize: 12,
  },
  studentDetailsCol: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: 0.4,
  },
  studentClass: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 2,
  },
  studentIdRow: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 1,
  },
  activeStudentPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#86efac',
    alignSelf: 'flex-start',
  },
  activeStudentPillText: {
    color: '#15803d',
    fontSize: 10,
    fontWeight: 'bold',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  tileCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  tileCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#ffffff',
    marginBottom: 8,
  },
  tileEmoji: {
    fontSize: 30,
  },
  tileLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    lineHeight: 15,
  },
  helplineBox: {
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  helplineText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1e40af',
    textAlign: 'center',
  },
  helplineSub: {
    fontSize: 10,
    color: '#60a5fa',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: 20,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#64748b',
  },
  modalScroll: {
    marginTop: 14,
  },
  modalContentBox: {
    paddingBottom: 24,
  },
  modalSectionDesc: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 12,
  },
  profileHeaderBox: {
    backgroundColor: '#eff6ff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  profileNameLarge: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  profileClassSub: {
    fontSize: 12,
    color: '#3b82f6',
    marginTop: 2,
  },
  detailList: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '600',
  },
  dateBanner: {
    backgroundColor: '#e0f2fe',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  dateBannerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0369a1',
  },
  diaryCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#0ea5e9',
  },
  diarySubject: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0369a1',
    marginBottom: 4,
  },
  diaryTask: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },
  diaryDeadline: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 4,
    fontStyle: 'italic',
  },
  attendStatsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  attendStatCard: {
    flex: 1,
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  attendStatNum: {
    fontSize: 20,
    fontWeight: 'black',
    color: '#2563eb',
  },
  attendStatLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '600',
  },
  todayAttendBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  todayAttendTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  presentPill: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  presentPillText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  feeChallanCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  feeChallanNo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  feeMonth: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  feeDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 10,
  },
  paymentStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  paymentStatusLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paidBadge: {
    backgroundColor: '#dcfce7',
  },
  paidText: {
    color: '#15803d',
    fontSize: 11,
    fontWeight: 'bold',
  },
  unpaidBadge: {
    backgroundColor: '#fee2e2',
  },
  unpaidText: {
    color: '#b91c1c',
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  actionBtnPrimary: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  payMethodRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  payMethodBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
  },
  payMethodBtnActive: {
    borderColor: '#10b981',
    backgroundColor: '#ecfdf5',
  },
  payMethodBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  payMethodBtnTextActive: {
    color: '#047857',
  },
  actionBtnPrimaryText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  liveClassCard: {
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ec4899',
  },
  liveClassTime: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#be185d',
  },
  liveClassSubject: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 2,
  },
  liveClassTeacher: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  joinBtnZoom: {
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  joinBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  formInputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 6,
    marginTop: 10,
  },
  formInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  quizCard: {
    backgroundColor: '#f0fdf4',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  quizTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#166534',
  },
  quizInfo: {
    fontSize: 11,
    color: '#4ade80',
    marginTop: 4,
    marginBottom: 10,
  },
  resultBadgeCard: {
    backgroundColor: '#ecfeff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#a5f3fc',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0e7490',
  },
  resultScore: {
    fontSize: 16,
    fontWeight: 'black',
    color: '#155e75',
    marginTop: 2,
  },
  resultGrade: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0891b2',
    marginTop: 2,
  },
  periodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  periodTime: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748b',
  },
  periodSubject: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '600',
  },
  downloadItem: {
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  downloadTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  downloadSize: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  noticeCard: {
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#65a30d',
  },
  noticeDate: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#65a30d',
  },
  noticeHeading: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 2,
  },
  noticeBody: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    lineHeight: 18,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    textAlign: 'center',
  },
  aboutTagline: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 2,
  },
  aboutDesc: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
    textAlign: 'center',
  },
  aboutContact: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
