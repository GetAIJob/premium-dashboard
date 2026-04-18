import type { DashboardConfig, MetricDefinition, MetricsPayload, SeriesPoint } from '../config/types';

export const RANGE_DAYS: Record<'7d' | '30d' | '90d', number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

/** Slice the last N days from a time series (by position, not date). */
export function windowSeries<T extends SeriesPoint>(points: T[], days: number): T[] {
  return points.slice(-days);
}

/** Recompute KPI raw values (value + delta) for a given window, using a metric list to know WHICH keys to pull. */
export function recomputeKpi(
  payload: MetricsPayload,
  metrics: MetricDefinition[],
  days: number,
  seriesKey = 'daily',
): Record<string, { value: number; delta: number }> {
  const all = payload.series[seriesKey] ?? [];
  const cur = all.slice(-days);
  const prev = all.slice(-days * 2, -days);
  const result: Record<string, { value: number; delta: number }> = {};

  const avg = (arr: SeriesPoint[], k: string): number =>
    arr.length ? arr.reduce((s, x) => s + (Number(x[k]) || 0), 0) / arr.length : 0;
  const sum = (arr: SeriesPoint[], k: string): number =>
    arr.reduce((s, x) => s + (Number(x[k]) || 0), 0);

  for (const m of metrics) {
    const src = m.sparkline?.field ?? m.id;
    const aggregate = m.format === 'compact' || m.format === 'currency-compact' ? 'sum' : 'avg';
    const v = aggregate === 'sum' ? sum(cur, src) : avg(cur, src);
    const p = aggregate === 'sum' ? sum(prev, src) : avg(prev, src);
    let delta = 0;
    if (m.deltaUnit === 'percent') {
      delta = p ? ((v - p) / p) * 100 : 0;
    } else if (m.deltaUnit === 'pp') {
      delta = v - p;
    } else {
      delta = v - p;
    }
    result[m.id] = {
      value: +v.toFixed(4),
      delta: +delta.toFixed(3),
    };
  }
  return result;
}

/** Filter any date-bearing record list by first date of window. */
export function filterByWindow<T extends { date: string }>(items: T[], firstDate: string | undefined): T[] {
  if (!firstDate) return items;
  return items.filter((x) => x.date >= firstDate);
}

/** Resolve a CSS var grid span for a section. */
export function spanToCols(span: 'full' | 'half' | 'third' | 'two-thirds'): string {
  switch (span) {
    case 'half': return 'xl:col-span-3';
    case 'third': return 'xl:col-span-2';
    case 'two-thirds': return 'xl:col-span-4';
    case 'full':
    default: return 'xl:col-span-6';
  }
}

/** Validate a dashboard config references existing metric ids + datasets. */
export function validateConfig(
  dashboard: DashboardConfig,
  metrics: MetricDefinition[],
  payload: MetricsPayload,
): string[] {
  const metricIds = new Set(metrics.map((m) => m.id));
  const issues: string[] = [];
  for (const s of dashboard.sections) {
    if (s.type === 'kpi-row') {
      for (const id of s.kpiIds) {
        if (!metricIds.has(id)) issues.push(`Section ${s.id}: unknown metric id "${id}"`);
      }
    }
    if (s.type === 'chart') {
      const t = s.chart.type;
      const key = s.chart.dataKey;
      if (t === 'area-trend' && !payload.series[key]) issues.push(`Section ${s.id}: missing series "${key}"`);
      if (t === 'bar-compare' || t === 'radar-profile' || t === 'donut') {
        if (!payload.categorical[key]) issues.push(`Section ${s.id}: missing categorical "${key}"`);
      }
      if (t === 'scatter-drift' && !payload.scatter[key]) issues.push(`Section ${s.id}: missing scatter "${key}"`);
      if (t === 'heatmap' && !payload.heatmaps[key]) issues.push(`Section ${s.id}: missing heatmap "${key}"`);
    }
  }
  return issues;
}

export type { MetricsPayload } from '../config/types';
