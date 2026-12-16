import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type StatusTone = 'neutral' | 'warning';

function StatusChip({ label, tone }: { label: string; tone: StatusTone }) {
  return (
    <View
      style={[
        styles.statusChip,
        tone === 'warning' ? styles.statusChipWarning : styles.statusChipNeutral,
      ]}
    >
      <View
        style={[
          styles.statusDot,
          tone === 'warning' ? styles.statusDotWarning : styles.statusDotNeutral,
        ]}
      />
      <Text style={styles.statusChipText}>{label}</Text>
    </View>
  );
}

function MetricCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricNote}>{note}</Text>
    </View>
  );
}

export default function App() {
  const today = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }).format(new Date()),
    [],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.overline}>AYKEL CONNECT</Text>
            <Text style={styles.title}>Traffic Operations</Text>
          </View>
          <StatusChip label="Setup required" tone="warning" />
        </View>

        <View style={styles.dateRow}>
          <Text style={styles.dateText}>{today}</Text>
          <Text style={styles.locationText}>Aykel, Ethiopia</Text>
        </View>

        <View style={styles.metricsGrid}>
          <MetricCard
            label="Traffic observations"
            value="No data"
            note="Data source not configured"
          />
          <MetricCard
            label="Active incidents"
            value="—"
            note="No reports available"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Field operations</Text>
            <Text style={styles.sectionCaption}>Authorized workflows</Text>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Record a traffic observation"
              style={({ pressed }) => [
                styles.primaryAction,
                pressed && styles.actionPressed,
              ]}
            >
              <Text style={styles.actionIcon}>+</Text>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>Record observation</Text>
                <Text style={styles.actionSubtitle}>Road, time, and conditions</Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Report a traffic incident"
              style={({ pressed }) => [
                styles.secondaryAction,
                pressed && styles.actionPressed,
              ]}
            >
              <Text style={styles.alertIcon}>!</Text>
              <View style={styles.actionTextWrap}>
                <Text style={styles.secondaryActionTitle}>Report incident</Text>
                <Text style={styles.secondaryActionSubtitle}>Location and severity</Text>
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>System status</Text>
            <StatusChip label="Offline" tone="neutral" />
          </View>
          <View style={styles.statusCard}>
            <View style={styles.statusIcon}>
              <Text style={styles.statusIconText}>i</Text>
            </View>
            <View style={styles.statusTextWrap}>
              <Text style={styles.statusTitle}>Data collection is not connected</Text>
              <Text style={styles.statusBody}>
                Road observations, incident reports, and traffic intelligence will
                appear here after a verified data source is configured.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent activity</Text>
          </View>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No recent activity</Text>
            <Text style={styles.emptyText}>
              Submitted and validated field records will be listed here.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7F5',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overline: {
    color: '#5E7568',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    marginTop: 4,
    color: '#163329',
    fontSize: 26,
    fontWeight: '800',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusChipWarning: {
    backgroundColor: '#FFF1DA',
  },
  statusChipNeutral: {
    backgroundColor: '#E8EEEA',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusDotWarning: {
    backgroundColor: '#C27A12',
  },
  statusDotNeutral: {
    backgroundColor: '#728078',
  },
  statusChipText: {
    color: '#405148',
    fontSize: 12,
    fontWeight: '700',
  },
  dateRow: {
    marginTop: 18,
    marginBottom: 14,
  },
  dateText: {
    color: '#253C31',
    fontSize: 15,
    fontWeight: '700',
  },
  locationText: {
    marginTop: 3,
    color: '#718078',
    fontSize: 13,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minHeight: 126,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E7E3',
    padding: 16,
  },
  metricLabel: {
    color: '#66766F',
    fontSize: 12,
    fontWeight: '700',
  },
  metricValue: {
    marginTop: 16,
    color: '#163329',
    fontSize: 20,
    fontWeight: '800',
  },
  metricNote: {
    marginTop: 6,
    color: '#87948E',
    fontSize: 11,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#23372F',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionCaption: {
    color: '#87948E',
    fontSize: 11,
  },
  actionsRow: {
    gap: 10,
  },
  primaryAction: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#1E5A43',
    paddingHorizontal: 16,
  },
  secondaryAction: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5DF',
    paddingHorizontal: 16,
  },
  actionPressed: {
    opacity: 0.82,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    color: '#1E5A43',
    textAlign: 'center',
    lineHeight: 38,
    fontSize: 24,
    fontWeight: '800',
    marginRight: 12,
  },
  alertIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFF0DF',
    color: '#A85E12',
    textAlign: 'center',
    lineHeight: 38,
    fontSize: 20,
    fontWeight: '800',
    marginRight: 12,
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  actionSubtitle: {
    marginTop: 3,
    color: '#DCEADF',
    fontSize: 12,
  },
  secondaryActionTitle: {
    color: '#294136',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryActionSubtitle: {
    marginTop: 3,
    color: '#78877F',
    fontSize: 12,
  },
  statusCard: {
    flexDirection: 'row',
    borderRadius: 16,
    backgroundColor: '#EDF3EF',
    padding: 16,
  },
  statusIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginRight: 12,
  },
  statusIconText: {
    color: '#4D6659',
    fontSize: 16,
    fontWeight: '800',
  },
  statusTextWrap: {
    flex: 1,
  },
  statusTitle: {
    color: '#2A4236',
    fontSize: 14,
    fontWeight: '800',
  },
  statusBody: {
    marginTop: 5,
    color: '#68796F',
    fontSize: 12,
    lineHeight: 18,
  },
  emptyCard: {
    minHeight: 112,
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E7E3',
    borderStyle: 'dashed',
    backgroundColor: '#FAFCFB',
    padding: 18,
  },
  emptyTitle: {
    color: '#405048',
    fontSize: 14,
    fontWeight: '800',
  },
  emptyText: {
    marginTop: 6,
    color: '#87948E',
    fontSize: 12,
  },
});
