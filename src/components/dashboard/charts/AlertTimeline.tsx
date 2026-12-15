import { AlertTriangle } from 'lucide-react';
import { useDashboard } from '../core/DashboardProvider';
import { fmtDateShort } from '../../../lib/formatters';
import { useMotion } from '../../../lib/motion';

export default function AlertTimeline() {
  const { anomaliesWindowed, dailyWindowed, mode } = useDashboard();
  const M = useMotion();

  if (anomaliesWindowed.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[120px] text-[12px] text-(color:--color-text-3)">
        No alerts in this window · all clear
      </div>
    );
  }

  const first = dailyWindowed[0]?.date;
  const last = dailyWindowed[dailyWindowed.length - 1]?.date;
  if (!first || !last) return null;
  const start = new Date(first).getTime();
  const end = new Date(last).getTime();
  const span = Math.max(end - start, 1);

  return (
    <div className="relative min-h-[120px] py-4">
      <div className="relative h-16 rounded-full border border-(color:--color-border) bg-white/[0.015]">
        <div
          className="absolute inset-y-0 left-4 right-4 top-1/2 -translate-y-1/2 h-px"
          style={{ background: 'rgb(255 255 255 / 0.08)' }}
        />
        {anomaliesWindowed.map((a, i) => {
          const t = (new Date(a.date).getTime() - start) / span;
          const left = `calc(${(t * 100).toFixed(2)}% )`;
          const color = a.severity === 'critical' ? mode.brand.palette.danger : mode.brand.palette.warn;
          return (
            <M.div
              key={`${a.date}-${i}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left }}
              title={`${a.group} · ${a.type} · ${fmtDateShort(a.date)}`}
            >
              <div
                className="relative flex items-center justify-center size-6 rounded-full"
                style={{
                  background: `${color}22`,
                  border: `1px solid ${color}55`,
                }}
              >
                <AlertTriangle className="size-3" style={{ color }} strokeWidth={2.25} />
              </div>
            </M.div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[10px] tabular text-(color:--color-text-3) mt-2 px-1">
        <span>{fmtDateShort(first)}</span>
        <span>
          {anomaliesWindowed.length} events ·{' '}
          <span className="text-(color:--color-danger)">
            {anomaliesWindowed.filter((a) => a.severity === 'critical').length} critical
          </span>
        </span>
        <span>{fmtDateShort(last)}</span>
      </div>
    </div>
  );
}
