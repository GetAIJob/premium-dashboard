import type { MetricDefinition } from '../../types';

const metrics: MetricDefinition[] = [
  {
    id: 'mrr',
    label: 'MRR',
    format: 'currency-compact',
    trend: 'up-good',
    accent: '#34d399',
    deltaUnit: 'percent',
    hint: 'Recurring revenue · end of window',
    group: 'Revenue',
    sparkline: { from: 'daily', field: 'mrr' },
  },
  {
    id: 'signups',
    label: 'New Signups',
    format: 'compact',
    trend: 'up-good',
    accent: '#38bdf8',
    deltaUnit: 'percent',
    hint: 'Total qualified signups this window',
    group: 'Acquisition',
    sparkline: { from: 'daily', field: 'signups' },
  },
  {
    id: 'conversion',
    label: 'Trial Conversion',
    format: 'percent-2',
    trend: 'up-good',
    accent: '#a78bfa',
    deltaUnit: 'pp',
    hint: 'Trial → paid conversion rate',
    group: 'Activation',
    sparkline: { from: 'daily', field: 'conversion' },
  },
  {
    id: 'churn',
    label: 'Monthly Churn',
    format: 'percent-2',
    trend: 'down-good',
    accent: '#f87171',
    deltaUnit: 'pp',
    hint: 'Customer-logo churn (30-day)',
    group: 'Retention',
    sparkline: { from: 'daily', field: 'churn' },
  },
];

export default metrics;
