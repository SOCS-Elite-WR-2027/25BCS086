import React from 'react';
import { View, Text, Image, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAssessments } from '../context/AssessmentContext';
import HistoryCard from '../components/HistoryCard';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

export default function AssessmentHistoryScreen({ navigation }) {
  const { assessments } = useAssessments();

  if (!assessments || assessments.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Image
            source={require('../../assets/empty-illustration.png')}
            style={styles.emptyImage}
            resizeMode="contain"
            accessibilityLabel="Empty assessment history illustration"
          />
          <Text style={styles.emptyTitle}>No Assessment History</Text>
          <Text style={styles.emptyText}>
            No assessment completed yet. Start your weekly check-in.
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
      <FlatList
        data={assessments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <HistoryCard
            assessment={item}
            onPress={() => navigation.navigate('Result', { assessment: item })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyImage: {
    width: 160,
    height: 140,
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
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
});
