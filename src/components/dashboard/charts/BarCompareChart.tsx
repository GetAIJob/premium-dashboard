import { Bar, BarChart, Cell, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_AXIS, CHART_GRID_STROKE } from '../../../lib/chart-helpers';
import { formatValue, fmtCompact } from '../../../lib/formatters';
import { useDashboard } from '../core/DashboardProvider';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';
import type { MetricFormatter } from '../../../config/types';

interface Options {
  valueKey: string;
  horizontal?: boolean;
  format?: MetricFormatter;
}

interface Props {
  dataKey: string;
  options: Options;
}

export default function BarCompareChart({ dataKey, options }: Props) {
  const { payload, mode } = useDashboard();
  const reduced = usePrefersReducedMotion();
  const rows = payload.categorical[dataKey] ?? [];

  if (rows.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[280px] text-[12px] text-(color:--color-text-3)">
        No data available for this chart
      </div>
    );
  }

  const horizontal = options.horizontal ?? false;

  return (
    <div className="flex-1 min-h-[300px] h-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 300 }}>
        <BarChart
          data={rows}
          layout={horizontal ? 'vertical' : 'horizontal'}
          margin={{ top: 10, right: 24, bottom: 10, left: horizontal ? 80 : 0 }}
        >
          <CartesianGrid
            strokeDasharray="2 4"
            stroke={CHART_GRID_STROKE}
            horizontal={!horizontal}
            vertical={horizontal}
          />
          {horizontal ? (
            <>
              <XAxis type="number" {...CHART_AXIS} tickFormatter={(v: number) => fmtCompact(v, 0)} />
              <YAxis
                type="category"
                dataKey="label"
                {...CHART_AXIS}
                tick={{ ...CHART_AXIS.tick, fontSize: 12, fontFamily: 'var(--font-sans)' }}
                width={90}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="label"
                {...CHART_AXIS}
                tick={{ ...CHART_AXIS.tick, fontSize: 12, fontFamily: 'var(--font-sans)' }}
              />
              <YAxis {...CHART_AXIS} tickFormatter={(v: number) => fmtCompact(v, 0)} />
            </>
          )}
          <Tooltip
            cursor={{ fill: 'rgb(255,255,255,0.04)' }}
            content={({ active, payload: rs }) => {
              if (!active || !rs?.length) return null;
              const r = rs[0].payload;
              return (
                <div className="glass rounded-xl px-3 py-2">
                  <p className="text-[12px] font-medium text-(color:--color-text-1)">{r.label}</p>
                  <p className="text-[11px] tabular text-(color:--color-text-2) mt-1">
                    {formatValue(Number(r[options.valueKey]), options.format ?? 'compact')}
                  </p>
                </div>
              );
            }}
          />
          <Bar
            dataKey={options.valueKey}
            radius={[6, 6, 6, 6]}
            isAnimationActive={!reduced}
            animationDuration={700}
          >
            {rows.map((r, i) => (
              <Cell
                key={r.id}
                fill={r.color ?? mode.brand.palette.series[i % mode.brand.palette.series.length]}
                fillOpacity={0.9}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
