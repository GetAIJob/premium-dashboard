import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { fmtCompact, fmtDelta } from './formatters';

export type KpiTrend = 'up-good' | 'down-good' | 'neutral';

interface Props {
  label: string;
  value: string;
  delta: number;
  deltaUnit?: string;
  trend?: KpiTrend;
  sparkline?: number[];
  hint?: string;
  index?: number;
  accent?: string;
}

function deltaColor(trend: KpiTrend, delta: number) {
  if (delta === 0) return 'text-[--color-text-2]';
  const good = (trend === 'up-good' && delta > 0) || (trend === 'down-good' && delta < 0);
  if (trend === 'neutral') return 'text-[--color-text-2]';
  return good ? 'text-[--color-ok]' : 'text-[--color-danger]';
}

function DeltaIcon({ delta }: { delta: number }) {
  if (delta === 0) return <Minus className="size-3.5" strokeWidth={2.25} />;
  return delta > 0 ? (
    <ArrowUpRight className="size-3.5" strokeWidth={2.25} />
  ) : (
    <ArrowDownRight className="size-3.5" strokeWidth={2.25} />
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(max - min, 0.0001);
  const w = 72;
  const h = 22;
  const step = w / (data.length - 1);
  const points = data.map((v, i) => `${(i * step).toFixed(2)},${(h - ((v - min) / span) * h).toFixed(2)}`).join(' ');
  const last = data[data.length - 1];
  const lastX = w;
  const lastY = h - ((last - min) / span) * h;
  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${color.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <polygon
        points={`0,${h} ${points} ${w},${h}`}
        fill={`url(#spark-${color.slice(1)})`}
      />
      <circle cx={lastX} cy={lastY} r="2.25" fill={color} />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  deltaUnit = '',
  trend = 'neutral',
  sparkline,
  hint,
  index = 0,
  accent = '#7c5cff',
}: Props) {
  const color = deltaColor(trend, delta);
  const deltaStr = deltaUnit === '%'
    ? `${delta > 0 ? '+' : ''}${delta.toFixed(2)}%`
    : fmtDelta(delta, deltaUnit ? ` ${deltaUnit}` : '', Math.abs(delta) < 1 ? 2 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 + index * 0.06, duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className="glass rounded-2xl p-5 relative overflow-hidden group transition-colors duration-300 hover:border-[--color-border-hi]"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}99, transparent)` }}
      />
      <div className="flex items-start justify-between">
        <span className="text-[11px] uppercase tracking-[0.14em] text-[--color-text-3]">{label}</span>
        <div className="opacity-80 group-hover:opacity-100 transition">
          <Sparkline data={sparkline ?? []} color={accent} />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-[28px] leading-none tabular font-semibold text-[--color-text-1]">
          {value}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className={`inline-flex items-center gap-1 text-xs tabular ${color}`}>
          <DeltaIcon delta={delta} />
          <span>{deltaStr}</span>
          <span className="text-[--color-text-3]">vs prev</span>
        </div>
        {hint && <span className="text-[11px] text-[--color-text-3]">{hint}</span>}
      </div>
    </motion.div>
  );
}

export { fmtCompact };
