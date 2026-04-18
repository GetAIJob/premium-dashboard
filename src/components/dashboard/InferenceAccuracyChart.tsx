import payload from '../../data/mock_metrics.json';
import type { MetricsPayload } from '../../types/metrics';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartShell from './ChartShell';
import { useFilteredData } from './useFilteredData';
import { fmtCompact, fmtDateShort, fmtPct } from './formatters';

const data = payload as MetricsPayload;

const axisProps = {
  tickLine: false,
  axisLine: false,
  stroke: 'rgb(230,232,239,0.38)',
  tick: { fill: 'rgb(230,232,239,0.5)', fontSize: 11, fontFamily: 'var(--font-mono)' },
};

function ChartTooltip({ active, payload: rows, label }: any) {
  if (!active || !rows?.length) return null;
  const vol = rows.find((r: any) => r.dataKey === 'volume')?.value;
  const acc = rows.find((r: any) => r.dataKey === 'accuracy')?.value;
  return (
    <div className="glass rounded-xl px-3.5 py-2.5 min-w-[180px]">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-3]">
        {fmtDateShort(label)}
      </p>
      <div className="mt-2 flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-[11px] text-[--color-text-2]">
          <span className="size-2 rounded-full" style={{ background: '#22d3ee' }} />
          Volume
        </span>
        <span className="text-[12px] tabular text-[--color-text-1]">{fmtCompact(vol, 1)}</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-[11px] text-[--color-text-2]">
          <span className="size-2 rounded-full" style={{ background: '#7c5cff' }} />
          Accuracy
        </span>
        <span className="text-[12px] tabular text-[--color-text-1]">{fmtPct(acc, 2)}</span>
      </div>
    </div>
  );
}

export default function InferenceAccuracyChart() {
  const { daily } = useFilteredData(data);

  return (
    <ChartShell
      title="Inference Volume × Accuracy"
      subtitle="Dual-axis view of request throughput and model accuracy over time."
      badge={
        <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-[--color-accent-1]/10 text-[--color-accent-1] border border-[--color-accent-1]/25">
          Hero
        </span>
      }
      toolbar={
        <div className="flex items-center gap-3 text-[11px] text-[--color-text-3]">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: '#22d3ee' }} />
            Volume
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: '#7c5cff' }} />
            Accuracy
          </span>
        </div>
      }
      height={340}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={daily} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <defs>
            <linearGradient id="gradVolume" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="2 4"
            stroke="rgb(255,255,255,0.05)"
          />
          <XAxis
            dataKey="date"
            {...axisProps}
            tickFormatter={fmtDateShort}
            minTickGap={36}
          />
          <YAxis
            yAxisId="left"
            {...axisProps}
            tickFormatter={(v: number) => fmtCompact(v, 0)}
            width={44}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={['dataMin - 0.5', 'dataMax + 0.5']}
            {...axisProps}
            tickFormatter={(v: number) => `${v.toFixed(1)}%`}
            width={44}
          />
          <Tooltip
            cursor={{ stroke: 'rgb(255,255,255,0.12)', strokeWidth: 1 }}
            content={<ChartTooltip />}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="volume"
            stroke="#22d3ee"
            strokeWidth={1.75}
            fill="url(#gradVolume)"
            dot={false}
            activeDot={{ r: 4, fill: '#22d3ee', stroke: '#05060a', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={700}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="accuracy"
            stroke="#7c5cff"
            strokeWidth={1.75}
            dot={false}
            activeDot={{ r: 4, fill: '#7c5cff', stroke: '#05060a', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={900}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
