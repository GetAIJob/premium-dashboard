import payload from '../../data/mock_metrics.json';
import type { DriftPoint, MetricsPayload } from '../../types/metrics';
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
import ChartShell from './ChartShell';
import { useFilteredData } from './useFilteredData';
import { fmtDateShort } from './formatters';

const data = payload as MetricsPayload;

const axisProps = {
  tickLine: false,
  axisLine: false,
  stroke: 'rgb(230,232,239,0.38)',
  tick: { fill: 'rgb(230,232,239,0.5)', fontSize: 11, fontFamily: 'var(--font-mono)' },
};

/** Drift severity → color. Blends cool (safe) → amber (warning) → red (critical). */
function driftColor(d: number): string {
  if (d < 0.12) return '#22d3ee';
  if (d < 0.18) return '#7c5cff';
  if (d < 0.22) return '#f59e0b';
  return '#f87171';
}

function DriftDot(props: any) {
  const { cx, cy, payload: p } = props;
  const color = driftColor(p.drift);
  const r = Math.max(3, Math.min(9, p.size / 4));
  return (
    <g>
      {p.anomaly && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 6}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeOpacity={0.5}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r + 2}
        fill={color}
        fillOpacity={0.18}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={color}
        fillOpacity={0.95}
        stroke="rgb(5,6,10)"
        strokeWidth={1}
      />
    </g>
  );
}

function DriftTooltip({ active, payload: rows }: any) {
  if (!active || !rows?.length) return null;
  const p: DriftPoint = rows[0].payload;
  const modelLabel = data.models.find((m) => m.id === p.modelId)?.label ?? p.modelId;
  const severity = p.drift < 0.12 ? 'stable' : p.drift < 0.18 ? 'shifting' : p.drift < 0.22 ? 'warning' : 'critical';
  const severityColor = driftColor(p.drift);
  return (
    <div className="glass rounded-xl px-3.5 py-2.5 min-w-[200px]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-[--color-text-1]">{modelLabel}</p>
        <span
          className="text-[10px] tabular uppercase tracking-[0.12em] px-1.5 py-0.5 rounded"
          style={{ background: `${severityColor}22`, color: severityColor }}
        >
          {severity}
        </span>
      </div>
      <p className="text-[10px] tabular text-[--color-text-3] mt-0.5">{fmtDateShort(p.date)}</p>
      <div className="mt-2 space-y-1">
        <div className="flex justify-between text-[11px] tabular">
          <span className="text-[--color-text-3]">Latency</span>
          <span className="text-[--color-text-1]">{p.x} ms</span>
        </div>
        <div className="flex justify-between text-[11px] tabular">
          <span className="text-[--color-text-3]">Accuracy</span>
          <span className="text-[--color-text-1]">{p.y.toFixed(2)}%</span>
        </div>
        <div className="flex justify-between text-[11px] tabular">
          <span className="text-[--color-text-3]">Drift score</span>
          <span style={{ color: severityColor }}>{p.drift.toFixed(3)}</span>
        </div>
        {p.anomaly && (
          <div className="text-[10px] mt-1 text-[--color-danger] uppercase tracking-[0.12em]">
            ● Anomaly flagged
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({
  models,
  activeId,
  setActiveId,
}: {
  models: typeof data.models;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        onClick={() => setActiveId(null)}
        className={`px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
          activeId === null
            ? 'border-[--color-border-hi] bg-white/5 text-[--color-text-1]'
            : 'border-[--color-border] text-[--color-text-2] hover:border-[--color-border-hi]'
        }`}
      >
        All
      </button>
      {models.map((m) => {
        const active = activeId === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setActiveId(active ? null : m.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
              active
                ? 'border-[--color-border-hi] bg-white/5 text-[--color-text-1]'
                : 'border-[--color-border] text-[--color-text-2] hover:border-[--color-border-hi]'
            }`}
          >
            <span className="size-2 rounded-full" style={{ background: m.color }} />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}

export default function ModelDriftChart() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { drift } = useFilteredData(data);

  const points = useMemo(
    () => (activeId ? drift.filter((d) => d.modelId === activeId) : drift),
    [drift, activeId],
  );

  const anomalyCount = points.filter((p) => p.anomaly).length;

  return (
    <ChartShell
      title="Model Drift & Anomaly Detection"
      subtitle="Each point = one evaluation batch. Position: latency × accuracy. Color: drift magnitude. Ringed: anomaly."
      badge={
        <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-[--color-danger]/10 text-[--color-danger] border border-[--color-danger]/25">
          Live
        </span>
      }
      toolbar={
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-[11px] text-[--color-text-3] tabular">
            <span>{points.length} pts</span>
            <span>·</span>
            <span className="text-[--color-danger]">{anomalyCount} anomaly</span>
          </div>
          <Legend models={data.models} activeId={activeId} setActiveId={setActiveId} />
        </div>
      }
      height={420}
      className="col-span-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -4 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="rgb(255,255,255,0.05)" />
          <XAxis
            type="number"
            dataKey="x"
            name="Latency"
            domain={['dataMin - 10', 'dataMax + 10']}
            {...axisProps}
            tickFormatter={(v: number) => `${v} ms`}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Accuracy"
            domain={['dataMin - 0.5', 'dataMax + 0.5']}
            {...axisProps}
            tickFormatter={(v: number) => `${v.toFixed(1)}%`}
            width={46}
          />
          <ZAxis type="number" dataKey="size" range={[20, 160]} />
          <Tooltip cursor={{ stroke: 'rgb(255,255,255,0.12)' }} content={<DriftTooltip />} />
          <Scatter
            data={points}
            shape={<DriftDot />}
            isAnimationActive
            animationDuration={600}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
