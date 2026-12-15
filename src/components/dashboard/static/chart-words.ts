import type { Section } from '../../../config/types';

export const CHART_WORDS: Record<string, string> = {
  'area-trend': 'area chart',
  'bar-compare': 'bar chart',
  'radar-profile': 'radar chart',
  'scatter-drift': 'scatter chart',
  heatmap: 'heatmap',
  donut: 'donut chart',
  'alert-timeline': 'timeline',
};

/** Human wording of a section's visual type (also used by the build check). */
export function sectionKind(s: Section): string {
  if (s.type === 'chart') return CHART_WORDS[s.chart.type] ?? s.chart.type;
  if (s.type === 'insights') return s.insightKey === 'alerts' ? 'timeline' : 'event list';
  if (s.type === 'kpi-row') return 'KPI row';
  return 'custom section';
}
