import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import theme from '../theme/theme';

function getRiskColors(category) {
  if (category === 'High') {
    return { bg: theme.colors.dangerLight, text: theme.colors.danger };
  }
  if (category === 'Moderate') {
    return { bg: theme.colors.warningLight, text: theme.colors.warning };
  }
  return { bg: theme.colors.successLight, text: theme.colors.success };
}

export default function HistoryCard({ assessment, onPress }) {
  const { date, percentage, riskCategory } = assessment;
  const formattedDate = new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const badgeColors = getRiskColors(riskCategory);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View>
        <Text style={styles.dateText}>{formattedDate}</Text>
        <Text style={styles.scoreText}>Burnout Risk: {percentage}%</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: badgeColors.bg }]}>
        <Text style={[styles.badgeText, { color: badgeColors.text }]}>
          {riskCategory}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm + 4,
  },
  dateText: {
    fontSize: theme.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  scoreText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
  },
  badge: {
    paddingHorizontal: theme.spacing.sm + 4,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.full,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
  },
});
