import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useAssessments } from '../context/AssessmentContext';
import { getTopConcernFactor } from '../utils/recommendations';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

function getRiskColor(category) {
  if (category === 'High') return theme.colors.danger;
  if (category === 'Moderate') return theme.colors.warning;
  return theme.colors.success;
}

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { assessments, isLoading } = useAssessments();

  const todayLabel = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const summary = useMemo(() => {
    if (!assessments || assessments.length === 0) {
      return null;
    }
    const latest = assessments[0];
    const topFactor = getTopConcernFactor(latest.factorScores);
    const formattedDate = new Date(latest.date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return {
      latest,
      topFactor,
      formattedDate,
    };
  }, [assessments]);

  function handleLogout() {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        logout();
      }
      return;
    }
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hi, {user?.name || 'there'}</Text>
            <Text style={styles.dateText}>{todayLabel}</Text>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
            accessibilityLabel="Log out"
          >
            <Ionicons name="log-out-outline" size={22} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.cardTitle}>Weekly Well-being Check-in</Text>
          <Text style={styles.cardSubtitle}>
            Take 2 minutes to reflect on your workload, sleep, control, and recovery.
          </Text>
          <AppButton
            title="Start Weekly Assessment"
            onPress={() => navigation.navigate('Assessment')}
          />
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : summary ? (
          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Latest Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Risk Category</Text>
                <Text
                  style={[
                    styles.summaryValue,
                    { color: getRiskColor(summary.latest.riskCategory) },
                  ]}
                >
                  {summary.latest.riskCategory} ({summary.latest.percentage}%)
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Last Check-in</Text>
                <Text style={styles.summaryValue}>{summary.formattedDate}</Text>
              </View>
            </View>
            {summary.topFactor ? (
              <View style={styles.attentionCard}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color={theme.colors.warning}
                />
                <Text style={styles.attentionText}>
                  Factor needing attention:{' '}
                  <Text style={styles.attentionBold}>
                    {summary.topFactor.factor} ({summary.topFactor.percentage}%)
                  </Text>
                </Text>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="clipboard-outline"
              size={36}
              color={theme.colors.mutedText}
            />
            <Text style={styles.emptyText}>
              No assessment completed yet. Start your weekly check-in.
            </Text>
          </View>
        )}

        <View style={styles.navSection}>
          <Text style={styles.sectionTitle}>Explore</Text>
          {summary ? (
            <TouchableOpacity
              style={styles.navItem}
              onPress={() =>
                navigation.navigate('Result', { assessment: summary.latest })
              }
            >
              <Ionicons name="analytics-outline" size={22} color={theme.colors.primary} />
              <Text style={styles.navItemText}>Latest Results & Actions</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedText} />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate('AssessmentHistory')}
          >
            <Ionicons name="time-outline" size={22} color={theme.colors.primary} />
            <Text style={styles.navItemText}>Assessment History</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedText} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate('MonthlyTrend')}
          >
            <Ionicons name="trending-up-outline" size={22} color={theme.colors.primary} />
            <Text style={styles.navItemText}>Monthly Burnout Trends</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedText} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  greeting: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: '700',
    color: theme.colors.text,
  },
  dateText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  logoutButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.dangerLight,
  },
  welcomeCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  cardTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  cardSubtitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  loadingBox: {
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
  },
  summarySection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm + 2,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: theme.spacing.sm + 4,
    marginBottom: theme.spacing.sm + 4,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
  },
  attentionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warningLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  attentionText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text,
  },
  attentionBold: {
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  emptyText: {
    marginTop: theme.spacing.sm,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    textAlign: 'center',
  },
  navSection: {
    gap: theme.spacing.sm,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm + 4,
  },
  navItemText: {
    flex: 1,
    fontSize: theme.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
