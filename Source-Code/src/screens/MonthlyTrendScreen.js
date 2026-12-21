import React, { useMemo } from 'react';
import { View, Text, ScrollView, Share, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAssessments } from '../context/AssessmentContext';
import {
  calculateMonthlyTrends,
  analyzeFactorTrends,
  formatShareableTrendSummary,
} from '../utils/trendUtils';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

function getDirectionColor(direction) {
  if (direction === 'improving') return theme.colors.success;
  if (direction === 'worsening') return theme.colors.danger;
  return theme.colors.primary;
}

export default function MonthlyTrendScreen({ navigation }) {
  const { assessments } = useAssessments();

  const monthlyTrends = useMemo(
    () => calculateMonthlyTrends(assessments),
    [assessments]
  );

  const factorAnalysis = useMemo(
    () => analyzeFactorTrends(monthlyTrends),
    [monthlyTrends]
  );

  async function handleShare() {
    const message = formatShareableTrendSummary(monthlyTrends, factorAnalysis);
    try {
      await Share.share({
        title: 'BurnoutRadar Monthly Trend',
        message,
      });
    } catch (err) {
      console.warn('Share cancelled or failed:', err);
    }
  }

  if (monthlyTrends.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Monthly Trends Yet</Text>
          <Text style={styles.emptyText}>
            No assessment completed yet. Start your weekly check-in to see your month-wise trend.
          </Text>
          <AppButton
            title="Start Weekly Assessment"
            onPress={() => navigation.navigate('Assessment')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Month-Wise Burnout Risk</Text>
          {monthlyTrends.map((m) => {
            const barColor = getDirectionColor(m.direction);
            const deltaLabel =
              m.delta === 0
                ? 'baseline'
                : m.delta > 0
                ? `+${m.delta}%`
                : `${m.delta}%`;
            return (
              <View key={m.monthKey} style={styles.monthRow}>
                <View style={styles.monthHeader}>
                  <Text style={styles.monthLabel}>{m.label}</Text>
                  <Text style={[styles.monthScore, { color: barColor }]}>
                    {m.averageScore}% ({deltaLabel})
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${m.averageScore}%`, backgroundColor: barColor },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Factor-Wise Trend Analysis</Text>
          {factorAnalysis.factors.map((f) => {
            const color = getDirectionColor(f.status);
            return (
              <View key={f.factor} style={styles.factorRow}>
                <Text style={styles.factorName}>{f.factor}</Text>
                <View style={styles.factorRight}>
                  <Text style={styles.factorScore}>{f.latestScore}%</Text>
                  <Text style={[styles.factorStatus, { color }]}>
                    {f.status}
                  </Text>
                </View>
              </View>
            );
          })}

          {factorAnalysis.improvingFactor ? (
            <Text style={styles.highlightGood}>
              Improving: {factorAnalysis.improvingFactor}
            </Text>
          ) : null}
          {factorAnalysis.attentionFactor ? (
            <Text style={styles.highlightWarn}>
              Needs attention: {factorAnalysis.attentionFactor}
            </Text>
          ) : null}
        </View>

        <AppButton
          title="Share Trend Summary"
          variant="outline"
          onPress={handleShare}
        />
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
  emptyContainer: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  emptyText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  monthRow: {
    marginBottom: theme.spacing.md,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  monthLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  monthScore: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '700',
  },
  barTrack: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  factorName: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  factorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  factorScore: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '700',
    color: theme.colors.text,
  },
  factorStatus: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  highlightGood: {
    marginTop: theme.spacing.md,
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.success,
  },
  highlightWarn: {
    marginTop: theme.spacing.xs,
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.warning,
  },
});
