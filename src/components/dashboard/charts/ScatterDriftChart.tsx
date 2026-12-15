import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import type { MetricFormatter, ScatterPoint } from '../../../config/types';
import { useDashboard } from '../core/DashboardProvider';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';
import { CHART_AXIS, CHART_GRID_STROKE, severityBucket } from '../../../lib/chart-helpers';
import { formatValue, fmtDateShort } from '../../../lib/formatters';

interface Options {
  xLabel?: string;
  yLabel?: string;
  xFormat?: MetricFormatter;
  yFormat?: MetricFormatter;
}

interface Props {
  dataKey: string;
  options?: Options;
}

function pointColor(p: ScatterPoint, palette: { accent1: string; accent2: string; warn: string; danger: string }) {
  const score = p.score ?? 0;
  const b = severityBucket(score);
  switch (b) {
    case 'stable': return palette.accent2;
    case 'shifting': return palette.accent1;
    case 'warning': return palette.warn;
    case 'critical': return palette.danger;
  }
}

function DriftDot(props: any) {
  const { cx, cy, payload: p, __palette } = props;
  const color = pointColor(p as ScatterPoint, __palette);
  const r = Math.max(3, Math.min(9, (p.size ?? 12) / 4));
  return (
    <g>
      {p.anomaly && (
        <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke={color} strokeWidth={1} strokeOpacity={0.5} />
      )}
      <circle cx={cx} cy={cy} r={r + 2} fill={color} fillOpacity={0.18} />
      <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.95} stroke="rgb(5,6,10)" strokeWidth={1} />
    </g>
  );
}

export default function ScatterDriftChart({ dataKey, options = {} }: Props) {
  const { payload, mode, dailyWindowed } = useDashboard();
  const reduced = usePrefersReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);
  const raw = payload.scatter[dataKey] ?? [];

  const firstDate = dailyWindowed[0]?.date;
  const windowed = useMemo(
    () => (firstDate ? raw.filter((p) => p.date >= firstDate) : raw),
    [raw, firstDate],
  );

  const points = useMemo(
    () => (activeId ? windowed.filter((p) => p.groupId === activeId) : windowed),
    [windowed, activeId],
  );

  const anomalyCount = points.filter((p) => p.anomaly).length;
  const groups = payload.groups ?? [];
  const palette = mode.brand.palette;

  if (raw.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[300px] text-[12px] text-(color:--color-text-3)">
        No scatter data available for this mode
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="text-[11px] text-(color:--color-text-3) tabular">
          {points.length} pts · <span className="text-(color:--color-danger)">{anomalyCount} anomaly</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            aria-pressed={activeId === null}
            onClick={() => setActiveId(null)}
            className={`px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
              activeId === null
                ? 'border-(color:--color-border-hi) bg-white/5 text-(color:--color-text-1)'
                : 'border-(color:--color-border) text-(color:--color-text-2) hover:border-(color:--color-border-hi)'
            }`}
          >
            All
          </button>
          {groups.map((g) => {
            const active = activeId === g.id;
            return (
              <button
                key={g.id}
                aria-pressed={active}
                onClick={() => setActiveId(active ? null : g.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
                  active
                    ? 'border-(color:--color-border-hi) bg-white/5 text-(color:--color-text-1)'
                    : 'border-(color:--color-border) text-(color:--color-text-2) hover:border-(color:--color-border-hi)'
                }`}
              >
                <span className="size-2 rounded-full" style={{ background: g.color }} />
                {g.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex-1 min-h-[320px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 300 }}>
          <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -4 }}>
            <CartesianGrid strokeDasharray="2 4" stroke={CHART_GRID_STROKE} />
            <XAxis
              type="number"
              dataKey="x"
              name={options.xLabel ?? 'x'}
              domain={['dataMin - 10', 'dataMax + 10']}
              {...CHART_AXIS}
              tickFormatter={(v: number) => formatValue(v, options.xFormat ?? 'number')}
            />
            <YAxis
              type="number"
              dataKey="y"
              name={options.yLabel ?? 'y'}
              domain={['dataMin - 0.5', 'dataMax + 0.5']}
              {...CHART_AXIS}
              tickFormatter={(v: number) => formatValue(v, options.yFormat ?? 'number')}
              width={56}
            />
            <ZAxis type="number" dataKey="size" range={[20, 160]} />
            <Tooltip
              cursor={{ stroke: 'rgb(255,255,255,0.12)' }}
              content={({ active, payload: rs }) => {
                if (!active || !rs?.length) return null;
                const p = rs[0].payload as ScatterPoint;
                const label = groups.find((g) => g.id === p.groupId)?.label ?? p.groupId;
                const sev = severityBucket(p.score ?? 0);
                const color = pointColor(p, palette);
                return (
                  <div className="glass rounded-xl px-3.5 py-2.5 min-w-[200px]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[12px] font-medium text-(color:--color-text-1)">{label}</p>
                      <span
                        className="text-[10px] tabular uppercase tracking-[0.12em] px-1.5 py-0.5 rounded"
                        style={{ background: `${color}22`, color }}
                      >
                        {sev}
                      </span>
                    </div>
                    <p className="text-[10px] tabular text-(color:--color-text-3) mt-0.5">{fmtDateShort(p.date)}</p>
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[11px] tabular">
                        <span className="text-(color:--color-text-3)">{options.xLabel ?? 'x'}</span>
                        <span className="text-(color:--color-text-1)">{formatValue(p.x, options.xFormat ?? 'number')}</span>
                      </div>
                      <div className="flex justify-between text-[11px] tabular">
                        <span className="text-(color:--color-text-3)">{options.yLabel ?? 'y'}</span>
                        <span className="text-(color:--color-text-1)">{formatValue(p.y, options.yFormat ?? 'number')}</span>
                      </div>
                      {typeof p.score === 'number' && (
                        <div className="flex justify-between text-[11px] tabular">
                          <span className="text-(color:--color-text-3)">Score</span>
                          <span style={{ color }}>{p.score.toFixed(3)}</span>
                        </div>
                      )}
                      {p.anomaly && (
                        <div className="text-[10px] mt-1 text-(color:--color-danger) uppercase tracking-[0.12em]">
                          ● Anomaly flagged
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              data={points}
              shape={(p: any) => <DriftDot {...p} __palette={palette} />}
              isAnimationActive={!reduced}
              animationDuration={600}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
