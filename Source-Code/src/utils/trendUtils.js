import { FACTORS } from './assessmentQuestions';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Safely extracts YYYY-MM from an ISO date string or Date object using UTC
 * to prevent local timezone shifts from moving a date into an adjacent month.
 */
export function getMonthKey(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || !monthKey.includes('-')) return monthKey || '';
  const [year, monthStr] = monthKey.split('-');
  const monthIndex = parseInt(monthStr, 10) - 1;
  const monthName = MONTH_NAMES[monthIndex] || monthStr;
  return `${monthName} ${year}`;
}

/**
 * Groups assessments by month (YYYY-MM) and computes monthly averages.
 */
export function groupAssessmentsByMonth(assessments = []) {
  if (!Array.isArray(assessments) || assessments.length === 0) {
    return {};
  }

  const groups = {};

  assessments.forEach((item) => {
    if (!item || !item.date) return;
    const key = getMonthKey(item.date);
    if (!key) return;

    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  });

  return groups;
}

/**
 * Calculates chronological monthly trends with delta and direction.
 */
export function calculateMonthlyTrends(assessments = []) {
  const groups = groupAssessmentsByMonth(assessments);
  const sortedKeys = Object.keys(groups).sort();

  return sortedKeys.map((monthKey, index) => {
    const items = groups[monthKey];
    const count = items.length;

    const avgOverall = Math.round(
      items.reduce((sum, a) => sum + (a.percentage ?? 0), 0) / count
    );

    const factorAverages = {};
    FACTORS.forEach((factor) => {
      const valid = items
        .map((a) => a.factorScores?.[factor]?.percentage)
        .filter((v) => typeof v === 'number' && !Number.isNaN(v));
      factorAverages[factor] =
        valid.length > 0
          ? Math.round(valid.reduce((s, v) => s + v, 0) / valid.length)
          : 0;
    });

    const prevAvg = index > 0 ? sortedKeys[index - 1] : null;
    let delta = 0;
    let direction = 'stable';

    if (prevAvg !== null) {
      const prevItems = groups[prevAvg];
      const prevOverall = Math.round(
        prevItems.reduce((sum, a) => sum + (a.percentage ?? 0), 0) / prevItems.length
      );
      delta = avgOverall - prevOverall;
      if (delta <= -3) direction = 'improving';
      else if (delta >= 3) direction = 'worsening';
    }

    return {
      monthKey,
      label: formatMonthLabel(monthKey),
      count,
      averageScore: avgOverall,
      delta,
      direction,
      factorAverages,
    };
  });
}

/**
 * Analyses factor-wise trends between the earliest and latest available months
 * (or latest single month if only one month exists).
 */
export function analyzeFactorTrends(monthlyTrends = []) {
  if (!Array.isArray(monthlyTrends) || monthlyTrends.length === 0) {
    return {
      factors: [],
      improvingFactor: null,
      attentionFactor: null,
    };
  }

  const first = monthlyTrends[0];
  const latest = monthlyTrends[monthlyTrends.length - 1];

  const factors = FACTORS.map((factor) => {
    const startVal = first.factorAverages?.[factor] ?? 0;
    const endVal = latest.factorAverages?.[factor] ?? 0;
    const change = monthlyTrends.length > 1 ? endVal - startVal : 0;

    let status = 'stable';
    if (change <= -3) status = 'improving';
    else if (change >= 3) status = 'worsening';

    return {
      factor,
      latestScore: endVal,
      change,
      status,
    };
  });

  const improvingFactor =
    factors
      .filter((f) => f.change < 0)
      .sort((a, b) => a.change - b.change)[0]?.factor || null;

  const attentionFactor =
    [...factors].sort((a, b) => b.latestScore - a.latestScore)[0]?.factor || null;

  return {
    factors,
    improvingFactor,
    attentionFactor,
  };
}

/**
 * Formats a concise plain-text monthly trend summary for optional sharing.
 */
export function formatShareableTrendSummary(monthlyTrends = [], factorAnalysis = {}) {
  if (!monthlyTrends.length) {
    return 'BurnoutRadar: No monthly trend data available yet.';
  }

  const lines = ['BurnoutRadar — Monthly Well-being Trend Summary', ''];
  monthlyTrends.forEach((m) => {
    const sign = m.delta > 0 ? `+${m.delta}%` : `${m.delta}%`;
    lines.push(`• ${m.label}: ${m.averageScore}% risk (${m.count} check-in${m.count > 1 ? 's' : ''}, ${m.direction}, ${sign})`);
  });

  if (factorAnalysis.attentionFactor) {
    lines.push('', `Factor needing attention: ${factorAnalysis.attentionFactor}`);
  }
  if (factorAnalysis.improvingFactor) {
    lines.push(`Most improved factor: ${factorAnalysis.improvingFactor}`);
  }

  return lines.join('\n');
}
