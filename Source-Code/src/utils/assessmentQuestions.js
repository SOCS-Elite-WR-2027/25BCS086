export const FACTORS = ['Workload', 'Sleep', 'Control', 'Recovery'];

export const assessmentQuestions = [
  {
    id: 'w1',
    factor: 'Workload',
    question: 'How often did your workload feel unmanageable this week?',
    options: [
      { label: 'Never — comfortably manageable', value: 1 },
      { label: 'Occasionally — busy but doable', value: 2 },
      { label: 'Frequently — stretched thin', value: 3 },
      { label: 'Almost always — overwhelming', value: 4 },
    ],
  },
  {
    id: 'w2',
    factor: 'Workload',
    question: 'How often did you work beyond your planned hours?',
    options: [
      { label: 'Never — finished on time', value: 1 },
      { label: '1–2 days this week', value: 2 },
      { label: '3–4 days this week', value: 3 },
      { label: 'Every day this week', value: 4 },
    ],
  },
  {
    id: 's1',
    factor: 'Sleep',
    question: 'How rested did you feel on waking up most mornings?',
    options: [
      { label: 'Well-rested and alert', value: 1 },
      { label: 'Moderately rested', value: 2 },
      { label: 'Tired on most mornings', value: 3 },
      { label: 'Exhausted even after sleeping', value: 4 },
    ],
  },
  {
    id: 's2',
    factor: 'Sleep',
    question: 'How often did work thoughts disrupt your sleep?',
    options: [
      { label: 'Never', value: 1 },
      { label: 'Once or twice', value: 2 },
      { label: 'Several nights', value: 3 },
      { label: 'Almost every night', value: 4 },
    ],
  },
  {
    id: 'c1',
    factor: 'Control',
    question: 'How much control did you feel over your daily priorities?',
    options: [
      { label: 'Full control over my schedule', value: 1 },
      { label: 'Mostly in control', value: 2 },
      { label: 'Limited control — frequent interruptions', value: 3 },
      { label: 'No control — constantly reacting', value: 4 },
    ],
  },
  {
    id: 'c2',
    factor: 'Control',
    question: 'How comfortable did you feel saying no to extra tasks?',
    options: [
      { label: 'Very comfortable setting limits', value: 1 },
      { label: 'Somewhat comfortable', value: 2 },
      { label: 'Hesitant to push back', value: 3 },
      { label: 'Unable to say no', value: 4 },
    ],
  },
  {
    id: 'r1',
    factor: 'Recovery',
    question: 'How often did you take real breaks away from screens during workdays?',
    options: [
      { label: 'Every day, consistently', value: 1 },
      { label: 'Most days', value: 2 },
      { label: 'Rarely', value: 3 },
      { label: 'Never — worked straight through', value: 4 },
    ],
  },
  {
    id: 'r2',
    factor: 'Recovery',
    question: 'How well were you able to disconnect from work in the evenings?',
    options: [
      { label: 'Completely disconnected', value: 1 },
      { label: 'Mostly disconnected', value: 2 },
      { label: 'Checked messages occasionally', value: 3 },
      { label: 'Stayed connected / on-call mentally', value: 4 },
    ],
  },
];

export default assessmentQuestions;
