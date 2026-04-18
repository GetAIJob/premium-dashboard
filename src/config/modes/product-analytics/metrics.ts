import type { MetricDefinition } from '../../types';

const metrics: MetricDefinition[] = [
  { id: 'dau', label: 'DAU', format: 'compact', trend: 'up-good', accent: '#a78bfa', deltaUnit: 'percent', group: 'Engagement', sparkline: { from: 'daily', field: 'dau' } },
  { id: 'adoption', label: 'Feature Adoption', format: 'percent-2', trend: 'up-good', accent: '#f472b6', deltaUnit: 'pp', group: 'Engagement', sparkline: { from: 'daily', field: 'adoption' } },
  { id: 'sessionDepth', label: 'Session Depth', format: 'number', trend: 'up-good', accent: '#22d3ee', deltaUnit: 'percent', group: 'Engagement', sparkline: { from: 'daily', field: 'sessionDepth' } },
  { id: 'dropOff', label: 'Funnel Drop-off', format: 'percent-2', trend: 'down-good', accent: '#f87171', deltaUnit: 'pp', group: 'Funnel', sparkline: { from: 'daily', field: 'dropOff' } },
];

export default metrics;
