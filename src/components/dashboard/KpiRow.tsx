import payload from '../../data/mock_metrics.json';
import type { MetricsPayload } from '../../types/metrics';
import { KpiCard } from './KpiCard';
import { fmtCompact, fmtNumber, fmtPct } from './formatters';
import { useFilteredData } from './useFilteredData';

const data = payload as MetricsPayload;

export default function KpiRow() {
  const { kpi, daily } = useFilteredData(data);

  const sparkAccuracy = daily.map((d) => d.accuracy);
  const sparkLatency = daily.map((d) => d.latency);
  const sparkTokens = daily.map((d) => d.tokens);
  const sparkError = daily.map((d) => d.errorRate);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        index={0}
        label="Model Accuracy"
        value={fmtPct(kpi.accuracy.value, 2)}
        delta={kpi.accuracy.delta}
        deltaUnit="pp"
        trend="up-good"
        sparkline={sparkAccuracy}
        accent="#7c5cff"
        hint="avg"
      />
      <KpiCard
        index={1}
        label="P50 Latency"
        value={`${fmtNumber(kpi.latency.value)} ms`}
        delta={kpi.latency.delta}
        deltaUnit="ms"
        trend="down-good"
        sparkline={sparkLatency}
        accent="#22d3ee"
        hint="avg"
      />
      <KpiCard
        index={2}
        label="Tokens Processed"
        value={fmtCompact(kpi.tokens.value, 2)}
        delta={kpi.tokens.delta}
        deltaUnit="%"
        trend="up-good"
        sparkline={sparkTokens}
        accent="#34d399"
        hint="window"
      />
      <KpiCard
        index={3}
        label="Error Rate"
        value={fmtPct(kpi.errorRate.value, 3)}
        delta={kpi.errorRate.delta}
        deltaUnit="pp"
        trend="down-good"
        sparkline={sparkError}
        accent="#f87171"
        hint="avg"
      />
    </div>
  );
}
