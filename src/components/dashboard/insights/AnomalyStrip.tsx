import { AlertTriangle, Clock } from 'lucide-react';
import { useDashboard } from '../core/DashboardProvider';
import { fmtDateShort } from '../../../lib/formatters';
import { useMotion } from '../../../lib/motion';

export default function AnomalyStrip() {
  const { anomaliesWindowed, mode } = useDashboard();
  const M = useMotion();
  const items = anomaliesWindowed.slice(-6).reverse();

  if (items.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-sm text-(color:--color-text-2)">No anomalies in this window</p>
        <p className="text-xs text-(color:--color-text-3) mt-1">All monitored signals within tolerance.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-white/5">
      <li className="flex items-center justify-between pb-2 text-[11px] tabular text-(color:--color-text-3)">
        <span>Last {items.length} of {anomaliesWindowed.length}</span>
        <span className="text-(color:--color-danger)">
          {anomaliesWindowed.filter((a) => a.severity === 'critical').length} critical
        </span>
      </li>
      {items.map((a, i) => {
        const critical = a.severity === 'critical';
        const color = critical ? mode.brand.palette.danger : mode.brand.palette.warn;
        return (
          <M.li
            key={`${a.date}-${a.groupId}-${i}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            className="flex items-center gap-3 py-2.5"
          >
            <span
              className="inline-flex size-7 items-center justify-center rounded-lg shrink-0"
              style={{ background: `${color}22`, color }}
            >
              <AlertTriangle className="size-3.5" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-(color:--color-text-1) truncate">
                {a.group}
                <span className="mx-1.5 text-(color:--color-text-3)">·</span>
                <span className="text-(color:--color-text-2)">{a.type}</span>
              </p>
              <p className="text-[11px] text-(color:--color-text-3) tabular mt-0.5 flex items-center gap-1">
                <Clock className="size-3" strokeWidth={2} />
                {fmtDateShort(a.date)}
                <span>· score {a.value.toFixed(1)}</span>
              </p>
            </div>
            <span
              className="text-[10px] uppercase tracking-[0.12em] tabular px-2 py-0.5 rounded-full"
              style={{ background: `${color}1a`, color }}
            >
              {a.severity}
            </span>
          </M.li>
        );
      })}
    </ul>
  );
}
