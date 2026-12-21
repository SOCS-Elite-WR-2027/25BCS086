const FACTOR_RECOMMENDATIONS = {
  Workload: [
    'Prioritise your top 3 tasks each morning and defer or delegate lower-impact items.',
    'Set a firm end-of-day stop time and block 15 minutes before it to wrap up.',
    'Communicate capacity limits early when new requests arrive mid-week.',
  ],
  Sleep: [
    'Keep a consistent sleep and wake schedule, even on weekends.',
    'Create a 30-minute screen-free wind-down routine before bed.',
    'Write down lingering work tasks before leaving your desk so they do not follow you to bed.',
  ],
  Control: [
    'Block dedicated focus time on your calendar to reduce constant interruptions.',
    'Practice a polite boundary phrase for extra requests, such as "I can take this on if we reprioritise X."',
    'Clarify weekly expectations with your manager so priorities stay predictable.',
  ],
  Recovery: [
    'Take two short 10-minute breaks away from all screens during each workday.',
    'Mute work notifications after hours to protect evening recovery time.',
    'Plan at least one restorative non-work activity each week.',
  ],
};

/**
 * Identifies the factor with the highest burnout concern percentage.
 */
export function getTopConcernFactor(factorScores = {}) {
  const entries = Object.values(factorScores);
  if (entries.length === 0) {
    return null;
  }

  return entries.reduce((highest, current) => {
    if (!highest || current.percentage > highest.percentage) {
      return current;
    }
    return highest;
  }, null);
}

/**
 * Generates practical boundary-setting recommendations based on the highest-concern factor.
 */
export function getRecommendations(factorScores = {}, riskCategory = 'Low') {
  const topFactor = getTopConcernFactor(factorScores);
  if (!topFactor) {
    return {
      topFactor: null,
      summary: 'Complete a weekly check-in to receive personalised boundary-setting actions.',
      actions: [],
    };
  }

  const actions = FACTOR_RECOMMENDATIONS[topFactor.factor] || [];
  let summary = `Your primary area to watch is ${topFactor.factor} (${topFactor.percentage}%).`;

  if (riskCategory === 'High') {
    summary = `High burnout risk detected. Focus first on ${topFactor.factor} (${topFactor.percentage}%) and consider discussing workload boundaries with your manager or counsellor.`;
  } else if (riskCategory === 'Moderate') {
    summary = `Moderate stress signals. Small boundary-setting steps around ${topFactor.factor} (${topFactor.percentage}%) can help prevent escalation.`;
  }

  return {
    topFactor: topFactor.factor,
    topFactorPercentage: topFactor.percentage,
    summary,
    actions,
  };
}
