import type { DashboardConfig } from '../../types';

const dashboard: DashboardConfig = {
  defaultRange: '90d',
  rangePresets: ['7d', '30d', '90d'],
  density: 'comfortable',
  maxWidth: 1320,
  showModeSwitcher: true,
  sections: [
    {
      id: 'kpis',
      type: 'kpi-row',
      span: 'full',
      kpiIds: ['revenue', 'growth', 'burn', 'nps'],
      rangeAware: true,
    },
    {
      id: 'hero-revenue',
      type: 'chart',
      span: 'full',
      title: 'Revenue × Growth',
      subtitle: 'Trailing revenue against the growth rate envelope.',
      badge: { label: 'Hero', tone: 'accent' },
      rangeAware: true,
      chart: {
        type: 'area-trend',
        dataKey: 'daily',
        options: {
          primaryKey: 'revenue',
          primaryLabel: 'Revenue',
          primaryFormat: 'currency-compact',
          primaryAxis: 'left',
          secondaryKey: 'growth',
          secondaryLabel: 'Growth',
          secondaryFormat: 'percent-2',
          secondaryAxis: 'right',
        },
      },
    },
  ],
};

export default dashboard;
