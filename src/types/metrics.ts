export type RangeKey = '7d' | '30d' | '90d';

export interface Model {
  id: string;
  label: string;
  color: string;
}

export interface KpiMetric {
  value: number;
  delta: number;
  unit: string;
  deltaUnit?: string;
}

export interface Kpi {
  accuracy: KpiMetric;
  latency: KpiMetric;
  tokens: KpiMetric;
  errorRate: KpiMetric;
}

export interface DailyPoint {
  date: string;
  volume: number;
  accuracy: number;
  latency: number;
  tokens: number;
  errors: number;
  errorRate: number;
  driftScore: number;
}

export interface ComparisonRow {
  id: string;
  model: string;
  color: string;
  accuracy: number;
  latency: number;
  cost: number;
  throughput: number;
  stability: number;
}

export interface DriftPoint {
  date: string;
  modelId: string;
  x: number;
  y: number;
  size: number;
  drift: number;
  anomaly: boolean;
}

export interface Anomaly {
  date: string;
  modelId: string;
  model: string;
  type: 'accuracy-drop' | 'latency-spike';
  severity: 'warning' | 'critical';
  value: number;
}

export interface MetricsPayload {
  generated: string;
  dateRange: { start: string; end: string; days: number };
  models: Model[];
  kpi: Kpi;
  daily: DailyPoint[];
  comparison: ComparisonRow[];
  drift: DriftPoint[];
  anomalies: Anomaly[];
}
