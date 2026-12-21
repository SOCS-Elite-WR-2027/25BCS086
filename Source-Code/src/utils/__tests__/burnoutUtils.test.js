import {
  getRiskCategory,
  calculateFactorScores,
  calculateOverallScore,
} from '../scoreUtils';
import { getTopConcernFactor, getRecommendations } from '../recommendations';
import {
  getMonthKey,
  calculateMonthlyTrends,
  analyzeFactorTrends,
  formatShareableTrendSummary,
} from '../trendUtils';

describe('scoreUtils', () => {
  test('classifies risk categories accurately', () => {
    expect(getRiskCategory(25)).toBe('Low');
    expect(getRiskCategory(40)).toBe('Moderate');
    expect(getRiskCategory(69)).toBe('Moderate');
    expect(getRiskCategory(70)).toBe('High');
    expect(getRiskCategory(NaN)).toBe('Low');
  });

  test('calculates overall and factor scores for complete responses', () => {
    const responses = {
      w1: 4,
      w2: 4, // Workload: 8/8 = 100%
      s1: 2,
      s2: 2, // Sleep: 4/8 = 50%
      c1: 1,
      c2: 1, // Control: 2/8 = 25%
      r1: 3,
      r2: 3, // Recovery: 6/8 = 75%
    };

    const result = calculateOverallScore(responses);
    expect(result.totalScore).toBe(20);
    expect(result.maxScore).toBe(32);
    expect(result.percentage).toBe(63);
    expect(result.riskCategory).toBe('Moderate');
    expect(result.factorScores.Workload.percentage).toBe(100);
    expect(result.factorScores.Sleep.percentage).toBe(50);
    expect(result.factorScores.Control.percentage).toBe(25);
    expect(result.factorScores.Recovery.percentage).toBe(75);
  });

  test('handles missing or empty responses safely without NaN', () => {
    const result = calculateOverallScore({});
    expect(result.totalScore).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.riskCategory).toBe('Low');

    const partial = calculateFactorScores({ w1: 3 });
    expect(partial.Workload.percentage).toBe(75);
    expect(partial.Sleep.percentage).toBe(0);
  });
});

describe('recommendations', () => {
  test('identifies top concern factor and returns boundary-setting actions', () => {
    const factorScores = {
      Workload: { factor: 'Workload', percentage: 88 },
      Sleep: { factor: 'Sleep', percentage: 50 },
      Control: { factor: 'Control', percentage: 25 },
      Recovery: { factor: 'Recovery', percentage: 63 },
    };

    const top = getTopConcernFactor(factorScores);
    expect(top.factor).toBe('Workload');

    const rec = getRecommendations(factorScores, 'High');
    expect(rec.topFactor).toBe('Workload');
    expect(rec.actions.length).toBeGreaterThan(0);
    expect(rec.summary).toContain('High burnout risk');
  });
});

describe('trendUtils', () => {
  const sampleAssessments = [
    {
      id: 'a1',
      date: '2026-01-15T10:00:00.000Z',
      percentage: 75,
      factorScores: {
        Workload: { percentage: 80 },
        Sleep: { percentage: 70 },
        Control: { percentage: 75 },
        Recovery: { percentage: 75 },
      },
    },
    {
      id: 'a2',
      date: '2026-02-15T10:00:00.000Z',
      percentage: 55,
      factorScores: {
        Workload: { percentage: 60 },
        Sleep: { percentage: 50 },
        Control: { percentage: 55 },
        Recovery: { percentage: 55 },
      },
    },
  ];

  test('extracts UTC month key consistently', () => {
    expect(getMonthKey('2026-03-01T00:30:00.000Z')).toBe('2026-03');
    expect(getMonthKey('invalid-date')).toBeNull();
  });

  test('calculates monthly trends and factor-wise improvements', () => {
    const trends = calculateMonthlyTrends(sampleAssessments);
    expect(trends).toHaveLength(2);
    expect(trends[0].monthKey).toBe('2026-01');
    expect(trends[1].monthKey).toBe('2026-02');
    expect(trends[1].delta).toBe(-20);
    expect(trends[1].direction).toBe('improving');

    const factorAnalysis = analyzeFactorTrends(trends);
    expect(factorAnalysis.attentionFactor).toBe('Workload');
    expect(factorAnalysis.improvingFactor).toBeTruthy();

    const summary = formatShareableTrendSummary(trends, factorAnalysis);
    expect(summary).toContain('Jan 2026: 75% risk');
    expect(summary).toContain('Feb 2026: 55% risk');
  });
});
