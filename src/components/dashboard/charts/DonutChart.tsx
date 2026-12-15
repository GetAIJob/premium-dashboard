import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useDashboard } from '../core/DashboardProvider';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';
import { fmtCompact } from '../../../lib/formatters';

interface Options {
  valueKey: string;
}

interface Props {
  dataKey: string;
  options: Options;
}

export default function DonutChart({ dataKey, options }: Props) {
  const { payload, mode } = useDashboard();
  const reduced = usePrefersReducedMotion();
  const rows = payload.categorical[dataKey] ?? [];
  const total = rows.reduce((s, r) => s + Number(r[options.valueKey] ?? 0), 0);

  if (rows.length === 0 || total === 0) {
    return (
      <div className="flex items-center justify-center min-h-[240px] text-[12px] text-(color:--color-text-3)">
        No data
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 relative min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 300 }}>
          <PieChart>
            <Pie
              data={rows}
              dataKey={options.valueKey}
              nameKey="label"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={!reduced}
              animationDuration={700}
            >
              {rows.map((r, i) => (
                <Cell
                  key={r.id}
                  fill={r.color ?? mode.brand.palette.series[i % mode.brand.palette.series.length]}
                />
              ))}
            </Pie>
            <Tooltip
              cursor={{ fill: 'transparent' }}
              content={({ active, payload: rs }) => {
                if (!active || !rs?.length) return null;
                const p = rs[0].payload;
                const value = Number(p[options.valueKey]);
                const pct = (value / total) * 100;
                return (
                  <div className="glass rounded-xl px-3 py-2 min-w-[140px]">
                    <p className="text-[12px] font-medium text-(color:--color-text-1)">{p.label}</p>
                    <div className="flex items-baseline justify-between gap-3 mt-1 tabular text-[11px]">
                      <span className="text-(color:--color-text-3)">accounts</span>
                      <span className="text-(color:--color-text-1)">{fmtCompact(value, 0)}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 tabular text-[11px]">
                      <span className="text-(color:--color-text-3)">share</span>
                      <span className="text-(color:--color-text-1)">{pct.toFixed(1)}%</span>
                    </div>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-[10px] uppercase tracking-[0.14em] text-(color:--color-text-3)">Total</div>
          <div className="text-[24px] tabular font-semibold text-(color:--color-text-1) mt-0.5">
            {fmtCompact(total, 1)}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 mt-2 border-t border-(color:--color-border)">
        {rows.map((r, i) => {
          const color = r.color ?? mode.brand.palette.series[i % mode.brand.palette.series.length];
          const pct = ((Number(r[options.valueKey]) / total) * 100).toFixed(1);
          return (
            <div key={r.id} className="flex items-center gap-1.5 text-[11px] text-(color:--color-text-2)">
              <span className="size-2 rounded-full" style={{ background: color }} />
              <span>{r.label}</span>
              <span className="text-(color:--color-text-3) tabular">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
