import type { MetricDefinition } from '../../types';

const metrics: MetricDefinition[] = [
  {
    id: 'accuracy',
    label: 'Model Accuracy',
    format: 'percent-2',
    trend: 'up-good',
    accent: '#7c5cff',
    deltaUnit: 'pp',
    hint: 'Rolling average across the fleet',
    group: 'Performance',
    sparkline: { from: 'daily', field: 'accuracy' },
  },
  {
    id: 'latency',
    label: 'P50 Latency',
    format: 'ms',
    trend: 'down-good',
    accent: '#22d3ee',
    deltaUnit: 'absolute',
    hint: 'Median inference time',
    group: 'Performance',
    sparkline: { from: 'daily', field: 'latency' },
  },
  {
    id: 'tokens',
    label: 'Tokens Processed',
    format: 'compact',
    trend: 'up-good',
    accent: '#34d399',
    deltaUnit: 'percent',
    hint: 'Total tokens inferred this window',
    group: 'Usage',
    sparkline: { from: 'daily', field: 'tokens' },
  },
  {
    id: 'errorRate',
    label: 'Error Rate',
    format: 'percent-3',
    trend: 'down-good',
    accent: '#f87171',
    deltaUnit: 'pp',
    hint: 'Fraction of failed responses',
    group: 'Reliability',
    sparkline: { from: 'daily', field: 'errorRate' },
  },
];

export default metrics;
