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
      kpiIds: ['dau', 'adoption', 'sessionDepth', 'dropOff'],
      rangeAware: true,
    },
    {
      id: 'hero-usage',
      type: 'chart',
      span: 'full',
      title: 'DAU × Adoption',
      subtitle: 'Active users against feature adoption trajectory.',
      badge: { label: 'Hero', tone: 'accent' },
      rangeAware: true,
      chart: {
        type: 'area-trend',
        dataKey: 'daily',
        options: {
          primaryKey: 'dau',
          primaryLabel: 'DAU',
          primaryFormat: 'compact',
          primaryAxis: 'left',
          secondaryKey: 'adoption',
          secondaryLabel: 'Adoption',
          secondaryFormat: 'percent-2',
          secondaryAxis: 'right',
        },
      },
    },
    {
      id: 'funnel',
      type: 'chart',
      span: 'full',
      title: 'Activation Funnel',
      subtitle: 'Step-by-step conversion from visit → paid.',
      chart: {
        type: 'bar-compare',
        dataKey: 'funnel',
        options: { valueKey: 'users', horizontal: true },
      },
    },
  ],
};

export default dashboard;
