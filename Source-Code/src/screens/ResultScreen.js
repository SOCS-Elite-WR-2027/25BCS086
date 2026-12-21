import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Animated, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { getRecommendations } from '../utils/recommendations';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function getCategoryStyle(category) {
  if (category === 'High') {
    return { color: theme.colors.danger, bg: theme.colors.dangerLight };
  }
  if (category === 'Moderate') {
    return { color: theme.colors.warning, bg: theme.colors.warningLight };
  }
  return { color: theme.colors.success, bg: theme.colors.successLight };
}

function getFactorBarColor(percentage) {
  if (percentage >= 70) return theme.colors.danger;
  if (percentage >= 40) return theme.colors.warning;
  return theme.colors.success;
}

export default function ResultScreen({ route, navigation }) {
  const assessment = route?.params?.assessment;
  const animatedProgress = useRef(new Animated.Value(0)).current;

  const percentage = assessment?.percentage ?? 0;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: percentage,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  if (!assessment) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No assessment result to display.</Text>
          <AppButton
            title="Back to Dashboard"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
          />
        </View>
      </SafeAreaView>
    );
  }

  const { riskCategory, factorScores } = assessment;
  const catStyle = getCategoryStyle(riskCategory);
  const rec = getRecommendations(factorScores, riskCategory);

  const size = 148;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Overall Burnout Risk</Text>
          <View style={styles.gaugeWrapper}>
            <Svg width={size} height={size}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={theme.colors.border}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <AnimatedCircle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={catStyle.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                rotation="-90"
                origin={`${size / 2}, ${size / 2}`}
              />
            </Svg>
            <View style={styles.gaugeCenter}>
              <Text style={[styles.scoreValue, { color: catStyle.color }]}>
                {percentage}%
              </Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: catStyle.bg }]}>
            <Text style={[styles.badgeText, { color: catStyle.color }]}>
              {riskCategory} Risk
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Factor Breakdown</Text>
          {Object.values(factorScores || {}).map((item) => {
            const barColor = getFactorBarColor(item.percentage);
            const isTop = rec.topFactor === item.factor;
            return (
              <View
                key={item.factor}
                style={[styles.factorRow, isTop && styles.topFactorRow]}
              >
                <View style={styles.factorHeader}>
                  <Text style={styles.factorName}>
                    {item.factor} {isTop ? '• Focus Area' : ''}
                  </Text>
                  <Text style={[styles.factorScore, { color: barColor }]}>
                    {item.percentage}%
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${item.percentage}%`, backgroundColor: barColor },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.recHeading}>Boundary-Setting Actions</Text>
        <Text style={styles.recSummary}>{rec.summary}</Text>
        {rec.actions.map((action, idx) => (
          <View key={idx} style={styles.actionCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={theme.colors.primary}
            />
            <Text style={styles.actionText}>{action}</Text>
          </View>
        ))}

        <AppButton
          title="Return to Dashboard"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
          style={styles.homeButton}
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
    gap: theme.spacing.md,
  },
  emptyText: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.mutedText,
  },
  scoreCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  scoreLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.md,
    fontWeight: '600',
  },
  gaugeWrapper: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  gaugeCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.full,
  },
  badgeText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '700',
  },
  section: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  factorRow: {
    marginBottom: theme.spacing.md,
  },
  topFactorRow: {
    backgroundColor: theme.colors.secondaryLight,
    padding: theme.spacing.sm + 2,
    borderRadius: theme.borderRadius.md,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  factorName: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  factorScore: {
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
  recHeading: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  recSummary: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm + 2,
    ...theme.shadows.card,
  },
  actionText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text,
    lineHeight: 20,
  },
  homeButton: {
    marginTop: theme.spacing.md,
  },
});
