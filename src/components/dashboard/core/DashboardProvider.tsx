import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useStore } from '@nanostores/react';
import type { MetricsPayload, Mode } from '../../../config/types';
import { $range } from '../filters/stores';
import { RANGE_DAYS, filterByWindow, recomputeKpi, windowSeries } from '../../../lib/dashboard-utils';

interface DashboardContextValue {
  mode: Mode;
  payload: MetricsPayload;
  /** Windowed daily series (trimmed to the selected range) */
  dailyWindowed: MetricsPayload['series'][string];
  /** Anomalies filtered to the window */
  anomaliesWindowed: MetricsPayload['anomalies'];
  /** Computed KPI values for the window, keyed by metric.id */
  kpi: Record<string, { value: number; delta: number }>;
  /** Selected range key */
  range: '7d' | '30d' | '90d';
  days: number;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

interface ProviderProps {
  mode: Mode;
  payload: MetricsPayload;
  children: ReactNode;
}

export default function DashboardProvider({ mode, payload, children }: ProviderProps) {
  const range = useStore($range);
  const days = RANGE_DAYS[range];

  const value = useMemo<DashboardContextValue>(() => {
    const daily = payload.series.daily ?? [];
    const dailyWindowed = windowSeries(daily, days);
    const firstDate = dailyWindowed[0]?.date;
    const anomaliesWindowed = filterByWindow(payload.anomalies ?? [], firstDate);
    const kpi = recomputeKpi(payload, mode.metrics, days, 'daily');
    return { mode, payload, dailyWindowed, anomaliesWindowed, kpi, range, days };
  }, [mode, payload, days, range]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used inside <DashboardProvider>');
  return ctx;
}
