import { FACTORS, assessmentQuestions } from './assessmentQuestions';

const MAX_OPTION_SCORE = 4;

/**
 * Classifies a 0-100 burnout risk percentage into Low, Moderate, or High.
 * Higher scores represent greater burnout-related concerns.
 */
export function getRiskCategory(percentage) {
  if (typeof percentage !== 'number' || Number.isNaN(percentage)) {
    return 'Low';
  }
  if (percentage >= 70) {
    return 'High';
  }
  if (percentage >= 40) {
    return 'Moderate';
  }
  return 'Low';
}

/**
 * Calculates individual factor scores from a response map { [questionId]: number }.
 * Safely ignores missing or invalid responses instead of producing NaN.
 */
export function calculateFactorScores(responses = {}, questions = assessmentQuestions) {
  const safeResponses = responses && typeof responses === 'object' ? responses : {};
  const factorMap = {};

  FACTORS.forEach((factor) => {
    factorMap[factor] = {
      factor,
      score: 0,
      maxScore: 0,
      answeredCount: 0,
      totalCount: 0,
      percentage: 0,
    };
  });

  questions.forEach((q) => {
    if (!factorMap[q.factor]) {
      factorMap[q.factor] = {
        factor: q.factor,
        score: 0,
        maxScore: 0,
        answeredCount: 0,
        totalCount: 0,
        percentage: 0,
      };
    }

    const entry = factorMap[q.factor];
    entry.totalCount += 1;

    const val = safeResponses[q.id];
    if (typeof val === 'number' && !Number.isNaN(val) && val > 0) {
      entry.score += val;
      entry.maxScore += MAX_OPTION_SCORE;
      entry.answeredCount += 1;
    }
  });

  Object.values(factorMap).forEach((entry) => {
    entry.percentage =
      entry.maxScore > 0 ? Math.round((entry.score / entry.maxScore) * 100) : 0;
  });

  return factorMap;
}

/**
 * Calculates overall burnout risk score, percentage, risk category, and factor breakdown.
 */
export function calculateOverallScore(responses = {}, questions = assessmentQuestions) {
  const factorScores = calculateFactorScores(responses, questions);
  const factors = Object.values(factorScores);

  const totalScore = factors.reduce((sum, f) => sum + f.score, 0);
  const maxScore = factors.reduce((sum, f) => sum + f.maxScore, 0);
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const riskCategory = getRiskCategory(percentage);

  return {
    totalScore,
    maxScore,
    percentage,
    riskCategory,
    factorScores,
  };
}
