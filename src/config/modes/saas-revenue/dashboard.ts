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
      kpiIds: ['mrr', 'signups', 'conversion', 'churn'],
      rangeAware: true,
    },
    {
      id: 'hero-revenue',
      type: 'chart',
      span: 'full',
      title: 'MRR × New Signups',
      subtitle: 'Revenue build against top-of-funnel momentum.',
      badge: { label: 'Hero', tone: 'accent' },
      rangeAware: true,
      chart: {
        type: 'area-trend',
        dataKey: 'daily',
        options: {
          primaryKey: 'mrr',
          primaryLabel: 'MRR',
          primaryFormat: 'currency-compact',
          primaryAxis: 'left',
          secondaryKey: 'signups',
          secondaryLabel: 'Signups',
          secondaryFormat: 'compact',
          secondaryAxis: 'right',
        },
      },
    },
    {
      id: 'plan-mix',
      type: 'chart',
      span: 'third',
      title: 'Plan Mix',
      subtitle: 'Share of active subscribers by plan tier.',
      chart: {
        type: 'donut',
        dataKey: 'planMix',
        options: { valueKey: 'accounts' },
      },
    },
    {
      id: 'retention',
      type: 'chart',
      span: 'two-thirds',
      title: 'Cohort Retention',
      subtitle: '12-month retention curves for the last 6 cohorts.',
      chart: {
        type: 'heatmap',
        dataKey: 'retention',
        options: { scaleLabel: 'retained %' },
      },
    },
    {
      id: 'alerts',
      type: 'insights',
      span: 'full',
      title: 'Revenue Alerts',
      subtitle: 'Anomalous spikes + drops flagged across the window.',
      insightKey: 'anomalies',
      rangeAware: true,
    },
  ],
};

export default dashboard;
