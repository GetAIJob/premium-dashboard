import type { MetricDefinition } from '../../types';

const metrics: MetricDefinition[] = [
  { id: 'revenue', label: 'Revenue', format: 'currency-compact', trend: 'up-good', accent: '#f59e0b', deltaUnit: 'percent', group: 'Financial', sparkline: { from: 'daily', field: 'revenue' } },
  { id: 'growth', label: 'Growth Rate', format: 'percent-2', trend: 'up-good', accent: '#60a5fa', deltaUnit: 'pp', group: 'Financial', sparkline: { from: 'daily', field: 'growth' } },
  { id: 'burn', label: 'Burn Efficiency', format: 'percent-2', trend: 'up-good', accent: '#34d399', deltaUnit: 'pp', group: 'Capital', sparkline: { from: 'daily', field: 'burn' } },
  { id: 'nps', label: 'NPS', format: 'number', trend: 'up-good', accent: '#a78bfa', deltaUnit: 'absolute', group: 'Customer', sparkline: { from: 'daily', field: 'nps' } },
];

export default metrics;
