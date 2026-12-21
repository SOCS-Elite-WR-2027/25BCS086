import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { assessmentQuestions } from '../utils/assessmentQuestions';
import { calculateOverallScore } from '../utils/scoreUtils';
import { useAssessments } from '../context/AssessmentContext';
import QuestionCard from '../components/QuestionCard';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

export default function AssessmentScreen({ navigation }) {
  const { addAssessment } = useAssessments();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const totalQuestions = assessmentQuestions.length;
  const currentQuestion = assessmentQuestions[currentIndex];
  const answeredCount = Object.keys(responses).length;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const currentAnswer = responses[currentQuestion.id];

  function handleSelect(value) {
    setResponses((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  }

  function showAlert(title, message) {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  function handleNext() {
    if (currentAnswer === undefined) {
      showAlert('Selection Required', 'Please select an answer before continuing.');
      return;
    }
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
    }
  }

  function handlePrevious() {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }

  function handleSubmitPress() {
    const allAnswered = assessmentQuestions.every(
      (q) => responses[q.id] !== undefined
    );
    if (!allAnswered) {
      showAlert(
        'Incomplete Assessment',
        'Please answer all questions before submitting.'
      );
      return;
    }

    if (Platform.OS === 'web') {
      if (window.confirm('Are you ready to submit your weekly burnout check-in?')) {
        confirmSubmit();
      }
      return;
    }

    Alert.alert(
      'Submit Assessment',
      'Are you ready to submit your weekly burnout check-in?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: confirmSubmit },
      ]
    );
  }

  async function confirmSubmit() {
    if (submitting) return;
    setSubmitting(true);

    try {
      const result = calculateOverallScore(responses, assessmentQuestions);
      const saved = await addAssessment({
        responses,
        ...result,
      });

      if (saved) {
        navigation.replace('Result', { assessment: saved });
      } else {
        showAlert('Submission Failed', 'Unable to save your assessment. Please try again.');
      }
    } catch (err) {
      console.warn('Assessment submission error:', err);
      showAlert('Submission Failed', 'An unexpected error occurred while saving.');
    } finally {
      setSubmitting(false);
    }
  }

  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>
              {answeredCount} of {totalQuestions} completed
            </Text>
            <Text style={styles.progressPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>
        </View>

        <QuestionCard
          questionNumber={currentIndex + 1}
          totalQuestions={totalQuestions}
          question={currentQuestion}
          selectedValue={currentAnswer}
          onSelect={handleSelect}
        />

        <View style={styles.buttonRow}>
          <AppButton
            title="Previous"
            variant="outline"
            onPress={handlePrevious}
            disabled={currentIndex === 0 || submitting}
            style={styles.navButton}
          />
          {isLastQuestion ? (
            <AppButton
              title="Submit Assessment"
              onPress={handleSubmitPress}
              disabled={currentAnswer === undefined || submitting}
              loading={submitting}
              style={styles.navButton}
            />
          ) : (
            <AppButton
              title="Next"
              onPress={handleNext}
              disabled={currentAnswer === undefined}
              style={styles.navButton}
            />
          )}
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
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  progressSection: {
    marginBottom: theme.spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs + 2,
  },
  progressText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm + 4,
    marginTop: theme.spacing.lg,
  },
  navButton: {
    flex: 1,
  },
});
