import type { MetricDefinition } from '../../../config/types';
import { formatValue } from '../../../lib/formatters';
import { useDashboard } from '../core/DashboardProvider';
import KpiCard from './KpiCard';

interface Props {
  metricIds: string[];
}

export default function KpiRow({ metricIds }: Props) {
  const { mode, kpi, payload, dailyWindowed } = useDashboard();

  const metrics: MetricDefinition[] = metricIds
    .map((id) => mode.metrics.find((m) => m.id === id))
    .filter((m): m is MetricDefinition => !!m);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m, i) => {
        const raw = kpi[m.id] ?? { value: 0, delta: 0 };
        const sparkField = m.sparkline?.field ?? m.id;
        const sparkSource = m.sparkline?.from
          ? (payload.series[m.sparkline.from] ?? dailyWindowed)
          : dailyWindowed;
        const sparkWindow = sparkSource.slice(-dailyWindowed.length);
        const sparkline = sparkWindow
          .map((p) => Number(p[sparkField]))
          .filter((v) => Number.isFinite(v));
        return (
          <KpiCard
            key={m.id}
            index={i}
            metric={m}
            value={formatValue(raw.value, m.format)}
            delta={raw.delta}
            sparkline={sparkline}
          />
        );
      })}
    </div>
  );
}
