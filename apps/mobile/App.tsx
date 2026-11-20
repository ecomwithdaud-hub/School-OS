import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity } from 'react-native';
import { colors, roleBadgeColors } from '@school-os/ui-tokens';
import { Role } from '@school-os/shared-types';

export default function App() {
  const [activeRole, setActiveRole] = useState<Role>(Role.PARENT);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>School OS</Text>
        <Text style={styles.subtitle}>Lahore Cantt Public High School (LCPHS)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeader}>Role Workspace Simulator</Text>
        <Text style={styles.cardBody}>
          Current Active Role: <Text style={styles.boldText}>{activeRole}</Text>
        </Text>

        <View style={styles.badgeRow}>
          {[Role.PARENT, Role.TEACHER, Role.CAMPUS_ADMIN, Role.GATE_GUARD].map((role) => (
            <TouchableOpacity
              key={role}
              style={[
                styles.badgeButton,
                activeRole === role && styles.activeBadgeButton,
              ]}
              onPress={() => setActiveRole(role)}
            >
              <Text
                style={[
                  styles.badgeText,
                  activeRole === role && styles.activeBadgeText,
                ]}
              >
                {role}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Dual-Campus Segregation: Boys & Girls Campuses with unified parent switcher and offline SQLite attendance queue.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 16,
  },
  boldText: {
    fontWeight: '700',
    color: colors.primary[600],
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  activeBadgeButton: {
    backgroundColor: colors.primary[600],
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  activeBadgeText: {
    color: '#ffffff',
  },
  infoBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  infoText: {
    fontSize: 12,
    color: '#065f46',
    lineHeight: 18,
  },
});
