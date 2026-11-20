import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { colors } from '@school-os/ui-tokens';
import { Role } from '@school-os/shared-types';

interface StudentRosterItem {
  id: string;
  rollNo: string;
  name: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
}

export default function App() {
  const [activeRole, setActiveRole] = useState<Role>(Role.TEACHER);
  const [isOffline, setIsOffline] = useState(false);
  const [queuedSubmissions, setQueuedSubmissions] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);

  const [roster, setRoster] = useState<StudentRosterItem[]>([
    { id: '1', rollNo: '01', name: 'Ahmad Raza', status: 'PRESENT' },
    { id: '2', rollNo: '02', name: 'Bilal Tariq', status: 'PRESENT' },
    { id: '3', rollNo: '03', name: 'Hamza Farooq', status: 'PRESENT' },
    { id: '4', rollNo: '04', name: 'Daniyal Khan', status: 'PRESENT' },
    { id: '5', rollNo: '05', name: 'Usman Ali', status: 'PRESENT' },
  ]);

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

  const handleSubmitAttendance = () => {
    const absentCount = roster.filter((s) => s.status === 'ABSENT').length;
    if (isOffline) {
      setQueuedSubmissions((prev) => prev + 1);
      Alert.alert(
        'Offline Queue Saved',
        `Network offline. Submission queued with clientEventId in SQLite. Will sync automatically once connected. (${absentCount} absentees)`
      );
    } else {
      setSubmitted(true);
      Alert.alert(
        'Attendance Submitted',
        `30-second roll call committed! Atomic Outbox generated ${absentCount} absence push alert(s) for guardians.`
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar & Connection Status */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.appName}>School OS</Text>
          <Text style={styles.subName}>LCPHS — Boys Campus</Text>
        </View>
        <TouchableOpacity
          onPress={() => setIsOffline(!isOffline)}
          style={[styles.statusBadge, isOffline ? styles.offlineBadge : styles.onlineBadge]}
        >
          <Text style={[styles.statusText, isOffline ? styles.offlineText : styles.onlineText]}>
            {isOffline ? '⚡ Offline (Sim)' : '● Online'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Role Selector */}
      <View style={styles.roleContainer}>
        {[Role.TEACHER, Role.PARENT, Role.CAMPUS_ADMIN].map((r) => (
          <TouchableOpacity
            key={r}
            onPress={() => setActiveRole(r)}
            style={[styles.roleTab, activeRole === r && styles.activeRoleTab]}
          >
            <Text style={[styles.roleTabText, activeRole === r && styles.activeRoleTabText]}>
              {r}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Teacher 30-Second Roll Call Screen */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <div>
              <Text style={styles.sectionTitle}>Grade 9 — Section A</Text>
              <Text style={styles.sectionSubtitle}>
                Today: 21 Nov 2026 | Cutoff: 09:30 AM
              </Text>
            </div>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subName: {
    fontSize: 12,
    color: '#64748b',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  onlineBadge: {
    backgroundColor: '#ecfdf5',
  },
  offlineBadge: {
    backgroundColor: '#fffbeb',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  onlineText: {
    color: '#059669',
  },
  offlineText: {
    color: '#d97706',
  },
  roleContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#ffffff',
    gap: 8,
  },
  roleTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
  },
  activeRoleTab: {
    backgroundColor: colors.primary[600],
  },
  roleTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  activeRoleTabText: {
    color: '#ffffff',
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
});
