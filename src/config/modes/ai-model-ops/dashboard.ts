import type { DashboardConfig } from '../../types';

const dashboard: DashboardConfig = {
  defaultRange: '30d',
  rangePresets: ['7d', '30d', '90d'],
  density: 'comfortable',
  maxWidth: 1320,
  showModeSwitcher: true,
  sections: [
    {
      id: 'kpis',
      type: 'kpi-row',
      span: 'full',
      kpiIds: ['accuracy', 'latency', 'tokens', 'errorRate'],
      rangeAware: true,
    },
    {
      id: 'hero-inference',
      type: 'chart',
      span: 'full',
      title: 'Inference Volume × Accuracy',
      subtitle: 'Dual-axis view of request throughput and model accuracy over time.',
      badge: { label: 'Hero', tone: 'accent' },
      rangeAware: true,
      chart: {
        type: 'area-trend',
        dataKey: 'daily',
        options: {
          primaryKey: 'volume',
          primaryLabel: 'Volume',
          primaryFormat: 'compact',
          primaryAxis: 'left',
          secondaryKey: 'accuracy',
          secondaryLabel: 'Accuracy',
          secondaryFormat: 'percent-2',
          secondaryAxis: 'right',
        },
      },
    },
    {
      id: 'profile',
      type: 'chart',
      span: 'two-thirds',
      title: 'Model Performance Profile',
      subtitle: 'Normalized across 5 dimensions — higher is better. Latency & cost are inverted.',
      chart: {
        type: 'radar-profile',
        dataKey: 'comparison',
        options: {
          dimensions: [
            { key: 'accuracy', label: 'Accuracy', invert: false },
            { key: 'latency', label: 'Latency', invert: true },
            { key: 'cost', label: 'Cost', invert: true },
            { key: 'throughput', label: 'Throughput', invert: false },
            { key: 'stability', label: 'Stability', invert: false },
          ],
        },
      },
    },
    {
      id: 'anomalies',
      type: 'insights',
      span: 'third',
      title: 'Recent Anomalies',
      subtitle: 'Critical + warning events',
      insightKey: 'anomalies',
      rangeAware: true,
    },
    {
      id: 'drift',
      type: 'chart',
      span: 'full',
      title: 'Model Drift & Anomaly Detection',
      subtitle:
        'Each point = one evaluation batch. Position: latency × accuracy. Color: drift magnitude. Ringed: anomaly.',
      badge: { label: 'Live', tone: 'danger' },
      rangeAware: true,
      chart: {
        type: 'scatter-drift',
        dataKey: 'drift',
        options: {
          xLabel: 'Latency',
          yLabel: 'Accuracy',
          xFormat: 'ms',
          yFormat: 'percent-2',
        },
      },
    },
  ],
};

export default dashboard;
