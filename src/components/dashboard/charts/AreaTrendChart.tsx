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
import { formatValue, fmtDateShort } from '../../../lib/formatters';
import { CHART_AXIS, CHART_GRID_STROKE } from '../../../lib/chart-helpers';
import type { MetricFormatter } from '../../../config/types';
import { useDashboard } from '../core/DashboardProvider';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';

interface Options {
  primaryKey: string;
  primaryLabel: string;
  primaryFormat: MetricFormatter;
  primaryAxis?: 'left' | 'right';
  secondaryKey?: string;
  secondaryLabel?: string;
  secondaryFormat?: MetricFormatter;
  secondaryAxis?: 'left' | 'right';
}

interface Props {
  dataKey: string;
  options: Options;
}

export default function AreaTrendChart({ dataKey, options }: Props) {
  const { payload, dailyWindowed, mode } = useDashboard();
  const reduced = usePrefersReducedMotion();
  const source = dataKey === 'daily' ? dailyWindowed : payload.series[dataKey] ?? [];

  const primaryColor = mode.brand.palette.accent2;
  const secondaryColor = mode.brand.palette.accent1;

  const {
    primaryKey,
    primaryLabel,
    primaryFormat,
    primaryAxis = 'left',
    secondaryKey,
    secondaryLabel,
    secondaryFormat,
    secondaryAxis = 'right',
  } = options;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-end gap-3 text-[11px] text-(color:--color-text-3) mb-2">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: primaryColor }} />
          {primaryLabel}
        </span>
        {secondaryKey && (
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: secondaryColor }} />
            {secondaryLabel}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-[280px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 300 }}>
          <ComposedChart data={source} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="gradPrimary" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={primaryColor} stopOpacity={0.35} />
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="2 4" stroke={CHART_GRID_STROKE} />
            <XAxis dataKey="date" {...CHART_AXIS} tickFormatter={fmtDateShort} minTickGap={36} />
            <YAxis
              yAxisId="left"
              {...CHART_AXIS}
              tickFormatter={(v: number) => formatValue(v, primaryAxis === 'left' ? primaryFormat : (secondaryFormat ?? 'number'))}
              width={56}
            />
            {secondaryKey && (
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
                {...CHART_AXIS}
                tickFormatter={(v: number) => formatValue(v, secondaryFormat ?? 'number')}
                width={56}
              />
            )}
            <Tooltip
              cursor={{ stroke: 'rgb(255,255,255,0.12)', strokeWidth: 1 }}
              contentStyle={{ display: 'none' }}
              content={({ active, payload: rows, label }) => {
                if (!active || !rows?.length) return null;
                const row = rows[0].payload;
                return (
                  <div className="glass rounded-xl px-3.5 py-2.5 min-w-[180px]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-(color:--color-text-3)">
                      {fmtDateShort(String(label))}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-[11px] text-(color:--color-text-2)">
                        <span className="size-2 rounded-full" style={{ background: primaryColor }} />
                        {primaryLabel}
                      </span>
                      <span className="text-[12px] tabular text-(color:--color-text-1)">
                        {formatValue(Number(row[primaryKey]), primaryFormat)}
                      </span>
                    </div>
                    {secondaryKey && (
                      <div className="mt-1.5 flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-[11px] text-(color:--color-text-2)">
                          <span className="size-2 rounded-full" style={{ background: secondaryColor }} />
                          {secondaryLabel}
                        </span>
                        <span className="text-[12px] tabular text-(color:--color-text-1)">
                          {formatValue(Number(row[secondaryKey]), secondaryFormat ?? 'number')}
                        </span>
                      </div>
                    )}
                  </div>
                );
              }}
            />
            <Area
              yAxisId={primaryAxis}
              type="monotone"
              dataKey={primaryKey}
              stroke={primaryColor}
              strokeWidth={1.75}
              fill="url(#gradPrimary)"
              dot={false}
              activeDot={{ r: 4, fill: primaryColor, stroke: '#05060a', strokeWidth: 2 }}
              isAnimationActive={!reduced}
              animationDuration={700}
            />
            {secondaryKey && (
              <Line
                yAxisId={secondaryAxis}
                type="monotone"
                dataKey={secondaryKey}
                stroke={secondaryColor}
                strokeWidth={1.75}
                dot={false}
                activeDot={{ r: 4, fill: secondaryColor, stroke: '#05060a', strokeWidth: 2 }}
                isAnimationActive={!reduced}
                animationDuration={900}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
