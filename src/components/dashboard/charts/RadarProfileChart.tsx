import { useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { CategoryRow } from '../../../config/types';
import { useDashboard } from '../core/DashboardProvider';

interface Dim {
  key: string;
  label: string;
  invert?: boolean;
}

interface Options {
  dimensions: Dim[];
}

interface Props {
  dataKey: string;
  options: Options;
}

function toRadar(rows: CategoryRow[], dims: Dim[]) {
  const keys = dims.map((d) => d.key);
  const extents: Record<string, { min: number; max: number; invert?: boolean }> = {};
  for (const d of dims) {
    const vals = rows.map((r) => Number(r[d.key]) || 0);
    extents[d.key] = {
      min: Math.min(...vals),
      max: Math.max(...vals),
      invert: d.invert,
    };
  }
  return dims.map((d) => {
    const row: Record<string, number | string> = { dimension: d.label };
    const { min, max, invert } = extents[d.key];
    const span = Math.max(max - min, 0.0001);
    for (const r of rows) {
      const raw = Number(r[d.key]) || 0;
      const norm = ((raw - min) / span) * 100;
      row[r.id] = +(invert ? 100 - norm : norm).toFixed(1);
    }
    return row;
  });
}

export default function RadarProfileChart({ dataKey, options }: Props) {
  const { payload } = useDashboard();
  const rows = payload.categorical[dataKey] ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);
  const radarData = useMemo(() => toRadar(rows, options.dimensions), [rows, options.dimensions]);

  if (rows.length === 0) return <EmptyRadar />;

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {rows.map((r) => {
          const active = activeId === r.id;
          return (
            <button
              key={r.id}
              onMouseEnter={() => setActiveId(r.id)}
              onMouseLeave={() => setActiveId(null)}
              onClick={() => setActiveId(active ? null : r.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] transition-colors ${
                active
                  ? 'border-[--color-border-hi] bg-white/5 text-[--color-text-1]'
                  : 'border-[--color-border] text-[--color-text-2] hover:border-[--color-border-hi]'
              }`}
            >
              <span className="size-2 rounded-full" style={{ background: r.color ?? '#7c5cff' }} />
              {r.label}
            </button>
          );
        })}
      </div>
      <div className="flex-1 min-h-[300px]">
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
            <Tooltip
              content={({ active, payload: rs, label }) => {
                if (!active || !rs?.length) return null;
                return (
                  <div className="glass rounded-xl px-3 py-2 min-w-[160px]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-3]">
                      {label}
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {rs.map((r: any) => (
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
              }}
            />
            {rows.map((r) => {
              const opacity = activeId ? (activeId === r.id ? 1 : 0.18) : 0.85;
              return (
                <Radar
                  key={r.id}
                  name={r.label}
                  dataKey={r.id}
                  stroke={r.color ?? '#7c5cff'}
                  strokeWidth={1.75}
                  fill={r.color ?? '#7c5cff'}
                  fillOpacity={0.08}
                  strokeOpacity={opacity}
                  isAnimationActive
                  animationDuration={900}
                />
              );
            })}
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function EmptyRadar() {
  return (
    <div className="flex-1 flex items-center justify-center text-[12px] text-[--color-text-3] min-h-[300px]">
      No comparison data available for this mode
    </div>
  );
}
