import type { MetricFormatter, MetricsPayload, Mode, Section, SeriesPoint } from '../config/types';
import { formatValue, fmtDateShort, fmtCompact } from './formatters';
import { toRadar, type RadarDim } from './chart-helpers';

export interface DescribeCtx {
  mode: Mode;
  payload: MetricsPayload;
  dailyWindowed: SeriesPoint[];
  anomaliesWindowed: MetricsPayload['anomalies'];
  days: number;
}

const num = (v: unknown) => Number(v) || 0;

/** One data-derived sentence per chart section, built only from the windowed data on screen. */
export function describeSection(section: Section, ctx: DescribeCtx): string {
  if (section.type !== 'chart') return '';
  const { chart, title = 'Chart' } = section;
  const o = (chart.options ?? {}) as Record<string, any>;
  const { payload, dailyWindowed, anomaliesWindowed, days } = ctx;

  switch (chart.type) {
    case 'area-trend': {
      const src = chart.dataKey === 'daily' ? dailyWindowed : (payload.series[chart.dataKey] ?? []);
      if (!src.length) return `Area chart, ${title}: no data in this window.`;
      const key = String(o.primaryKey);
      const fmt = (o.primaryFormat ?? 'number') as MetricFormatter;
      const first = src[0];
      const last = src[src.length - 1];
      const top = src.reduce((a, b) => (num(b[key]) > num(a[key]) ? b : a));
      let s = `Area chart, ${title}: ${o.primaryLabel} moved from ${formatValue(num(first[key]), fmt)} to ${formatValue(num(last[key]), fmt)} over the last ${days} days; highest ${formatValue(num(top[key]), fmt)} on ${fmtDateShort(top.date)}.`;
      if (o.secondaryKey) {
        const sk = String(o.secondaryKey);
        const sf = (o.secondaryFormat ?? 'number') as MetricFormatter;
        s += ` ${o.secondaryLabel} moved from ${formatValue(num(first[sk]), sf)} to ${formatValue(num(last[sk]), sf)}.`;
      }
      return s;
    }
    case 'donut': {
      const rows = payload.categorical[chart.dataKey] ?? [];
      const vk = String(o.valueKey ?? 'value');
      const total = rows.reduce((s, r) => s + num(r[vk]), 0);
      if (!rows.length || !total) return `Donut chart, ${title}: no data.`;
      const top = rows.reduce((a, b) => (num(b[vk]) > num(a[vk]) ? b : a));
      return `Donut chart, ${title}: ${rows.length} slices, total ${fmtCompact(total, 1)}; largest is ${top.label} at ${((num(top[vk]) / total) * 100).toFixed(1)}%.`;
    }
    case 'bar-compare': {
      const rows = payload.categorical[chart.dataKey] ?? [];
      const vk = String(o.valueKey ?? 'value');
      if (!rows.length) return `Bar chart, ${title}: no data.`;
      const top = rows.reduce((a, b) => (num(b[vk]) > num(a[vk]) ? b : a));
      const low = rows.reduce((a, b) => (num(b[vk]) < num(a[vk]) ? b : a));
      return `Bar chart, ${title}: ${rows.length} steps; highest ${top.label} at ${fmtCompact(num(top[vk]), 1)}, lowest ${low.label} at ${fmtCompact(num(low[vk]), 1)}.`;
    }
    case 'heatmap': {
      const g = payload.heatmaps[chart.dataKey];
      if (!g) return `Heatmap, ${title}: no data.`;
      let hi = { v: -Infinity, r: 0, c: 0 };
      let lo = { v: Infinity, r: 0, c: 0 };
      g.values.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v > hi.v) hi = { v, r, c };
          if (v < lo.v) lo = { v, r, c };
        }),
      );
      return `Heatmap, ${title}: ${g.rowLabels.length} rows by ${g.colLabels.length} columns; highest ${hi.v.toFixed(0)} at ${g.rowLabels[hi.r]}, ${g.colLabels[hi.c]}; lowest ${lo.v.toFixed(0)} at ${g.rowLabels[lo.r]}, ${g.colLabels[lo.c]}.`;
    }
    case 'scatter-drift': {
      const first = dailyWindowed[0]?.date;
      const pts = (payload.scatter[chart.dataKey] ?? []).filter((p) => !first || p.date >= first);
      const an = pts.filter((p) => p.anomaly).length;
      return `Scatter chart, ${title}: ${pts.length} evaluation points, ${an} flagged as anomalies, over the last ${days} days.`;
    }
    case 'radar-profile': {
      const rows = payload.categorical[chart.dataKey] ?? [];
      const dims = (o.dimensions ?? []) as RadarDim[];
      if (!rows.length || !dims.length) return `Radar chart, ${title}: no data.`;
      const data = toRadar(rows, dims);
      const means = data.map((d) => ({
        label: String(d.dimension),
        v: rows.reduce((s, r) => s + num(d[r.id]), 0) / rows.length,
      }));
      const hi = means.reduce((a, b) => (b.v > a.v ? b : a));
      const lo = means.reduce((a, b) => (b.v < a.v ? b : a));
      return `Radar chart, ${title}: ${rows.length} models on ${dims.length} axes; strongest axis on average is ${hi.label}, weakest is ${lo.label}.`;
    }
    case 'alert-timeline': {
      const crit = anomaliesWindowed.filter((a) => a.severity === 'critical').length;
      return `Timeline, ${title}: ${anomaliesWindowed.length} events in the last ${days} days, ${crit} critical.`;
    }
    default:
      return '';
  }
}
