import { useStore } from '@nanostores/react';
import { useMemo } from 'react';
import type { DailyPoint, DriftPoint, Kpi, MetricsPayload } from '../../types/metrics';
import { $range, RANGE_DAYS } from './DateRangeStore';

export function useFilteredData(payload: MetricsPayload) {
  const range = useStore($range);
  const days = RANGE_DAYS[range];

  return useMemo(() => {
    const daily: DailyPoint[] = payload.daily.slice(-days);
    const firstDate = daily[0]?.date;
    const drift: DriftPoint[] = payload.drift.filter((d) => d.date >= firstDate);
    const anomalies = payload.anomalies.filter((a) => a.date >= firstDate);

    // Recompute KPI for visible window
    const prev = payload.daily.slice(-days * 2, -days);
    const avg = (arr: DailyPoint[], k: keyof DailyPoint) =>
      arr.reduce((s, x) => s + (x[k] as number), 0) / Math.max(arr.length, 1);
    const sum = (arr: DailyPoint[], k: keyof DailyPoint) =>
      arr.reduce((s, x) => s + (x[k] as number), 0);

    const kpi: Kpi = {
      accuracy: {
        value: +avg(daily, 'accuracy').toFixed(2),
        delta: +(avg(daily, 'accuracy') - avg(prev, 'accuracy')).toFixed(2),
        unit: '%',
      },
      latency: {
        value: Math.round(avg(daily, 'latency')),
        delta: Math.round(avg(daily, 'latency') - avg(prev, 'latency')),
        unit: 'ms',
      },
      tokens: {
        value: sum(daily, 'tokens'),
        delta: prev.length
          ? +(((sum(daily, 'tokens') - sum(prev, 'tokens')) / sum(prev, 'tokens')) * 100).toFixed(2)
          : 0,
        unit: 'tokens',
        deltaUnit: '%',
      },
      errorRate: {
        value: +avg(daily, 'errorRate').toFixed(3),
        delta: +(avg(daily, 'errorRate') - avg(prev, 'errorRate')).toFixed(3),
        unit: '%',
      },
    };

    return { range, daily, drift, anomalies, kpi };
  }, [payload, days, range]);
}
