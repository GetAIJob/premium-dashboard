import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { MetricDefinition } from '../../../config/types';
import { fmtDelta } from '../../../lib/formatters';
import Sparkline from './Sparkline';
import { useMotion } from '../../../lib/motion';

interface Props {
  metric: MetricDefinition;
  value: string;
  delta: number;
  sparkline?: number[];
  index?: number;
}

function deltaColor(trend: MetricDefinition['trend'], delta: number) {
  if (delta === 0) return 'text-(color:--color-text-2)';
  if (trend === 'neutral') return 'text-(color:--color-text-2)';
  const good = (trend === 'up-good' && delta > 0) || (trend === 'down-good' && delta < 0);
  return good ? 'text-(color:--color-ok)' : 'text-(color:--color-danger)';
}

function DeltaIcon({ delta }: { delta: number }) {
  if (delta === 0) return <Minus className="size-3.5" strokeWidth={2.25} />;
  return delta > 0 ? (
    <ArrowUpRight className="size-3.5" strokeWidth={2.25} />
  ) : (
    <ArrowDownRight className="size-3.5" strokeWidth={2.25} />
  );
}

export default function KpiCard({ metric, value, delta, sparkline, index = 0 }: Props) {
  const M = useMotion();
  const color = deltaColor(metric.trend, delta);
  const deltaStr = fmtDelta(delta, metric.deltaUnit ?? 'absolute', Math.abs(delta) < 10 ? 2 : 0);

  return (
    <M.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 + index * 0.06, duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className="glass rounded-2xl p-5 relative overflow-hidden group transition-colors duration-300 hover:border-(color:--color-border-hi)"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${metric.accent}99, transparent)` }}
      />
      <div className="flex items-start justify-between">
        <span className="text-[11px] uppercase tracking-[0.14em] text-(color:--color-text-3)">{metric.label}</span>
        {sparkline && sparkline.length > 1 && (
          <div className="opacity-80 group-hover:opacity-100 transition">
            <Sparkline data={sparkline} color={metric.accent} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-[28px] leading-none tabular font-semibold text-(color:--color-text-1)">
          {value}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className={`inline-flex items-center gap-1 text-xs tabular ${color}`}>
          <DeltaIcon delta={delta} />
          <span>{deltaStr}</span>
          <span className="text-(color:--color-text-3)">vs prev</span>
        </div>
        {metric.hint && (
          <span className="text-[11px] text-(color:--color-text-3) truncate max-w-[140px]">{metric.hint}</span>
        )}
      </div>
    </M.div>
  );
}
