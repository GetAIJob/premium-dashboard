import payload from '../../data/mock_metrics.json';
import type { MetricsPayload } from '../../types/metrics';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import ChartShell from './ChartShell';
import { useMemo, useState } from 'react';

const data = payload as MetricsPayload;

const DIMENSIONS = [
  { key: 'accuracy', label: 'Accuracy', hint: '%' },
  { key: 'latency', label: 'Latency', hint: 'ms' },
  { key: 'cost', label: 'Cost', hint: '$/1k' },
  { key: 'throughput', label: 'Throughput', hint: 'req/s' },
  { key: 'stability', label: 'Stability', hint: '%' },
] as const;

/**
 * Normalize each dimension into 0-100 for radar. Higher is better — so latency & cost are inverted.
 */
function toRadar(comparison: typeof data.comparison) {
  const keys = DIMENSIONS.map((d) => d.key);
  const extents: Record<string, { min: number; max: number; invert: boolean }> = {};
  for (const k of keys) {
    const vals = comparison.map((c) => c[k] as number);
    extents[k] = {
      min: Math.min(...vals),
      max: Math.max(...vals),
      invert: k === 'latency' || k === 'cost',
    };
  }
  return DIMENSIONS.map((d) => {
    const row: Record<string, number | string> = { dimension: d.label };
    const { min, max, invert } = extents[d.key];
    const span = Math.max(max - min, 0.0001);
    for (const c of comparison) {
      const raw = c[d.key] as number;
      const norm = ((raw - min) / span) * 100;
      row[c.id] = +(invert ? 100 - norm : norm).toFixed(1);
    }
    return row;
  });
}

function Legend({
  models,
  activeId,
  setActiveId,
}: {
  models: typeof data.comparison;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {models.map((m) => {
        const active = activeId === m.id;
        return (
          <button
            key={m.id}
            onMouseEnter={() => setActiveId(m.id)}
            onMouseLeave={() => setActiveId(null)}
            onClick={() => setActiveId(active ? null : m.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
              active
                ? 'border-[--color-border-hi] bg-white/5 text-[--color-text-1]'
                : 'border-[--color-border] text-[--color-text-2] hover:border-[--color-border-hi]'
            }`}
          >
            <span className="size-2 rounded-full" style={{ background: m.color }} />
            {m.model}
          </button>
        );
      })}
    </div>
  );
}

function RadarTooltip({ active, payload: rows, label }: any) {
  if (!active || !rows?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 min-w-[160px]">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-3]">
        {label}
      </p>
      <div className="mt-1.5 space-y-1">
        {rows.map((r: any) => (
          <div key={r.dataKey} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-[--color-text-2]">
              <span className="size-2 rounded-full" style={{ background: r.color }} />
              {r.name}
            </span>
            <span className="text-[12px] tabular text-[--color-text-1]">
              {Number(r.value).toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ModelComparisonChart() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const radarData = useMemo(() => toRadar(data.comparison), []);

  return (
    <ChartShell
      title="Model Performance Profile"
      subtitle="Normalized across 5 dimensions — higher is better. Latency & cost are inverted."
      height={380}
      toolbar={<Legend models={data.comparison} activeId={activeId} setActiveId={setActiveId} />}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={radarData} margin={{ top: 10, right: 40, bottom: 10, left: 40 }}>
          <PolarGrid stroke="rgb(255,255,255,0.08)" />
          <PolarAngleAxis
            dataKey="dimension"
            tick={{ fill: 'rgb(230,232,239,0.62)', fontSize: 11, fontFamily: 'var(--font-sans)' }}
            stroke="rgb(255,255,255,0.12)"
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={false}
            axisLine={false}
            tickCount={5}
            stroke="transparent"
          />
          <Tooltip content={<RadarTooltip />} />
          {data.comparison.map((m) => {
            const dim = activeId ? (activeId === m.id ? 1 : 0.18) : 0.85;
            return (
              <Radar
                key={m.id}
                name={m.model}
                dataKey={m.id}
                stroke={m.color}
                strokeWidth={1.75}
                fill={m.color}
                fillOpacity={0.08}
                strokeOpacity={dim}
                isAnimationActive
                animationDuration={900}
              />
            );
          })}
        </RadarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
