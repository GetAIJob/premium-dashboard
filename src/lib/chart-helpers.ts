export const CHART_AXIS = {
  tickLine: false,
  axisLine: false,
  stroke: 'rgb(230,232,239,0.38)',
  tick: {
    fill: 'rgb(230,232,239,0.5)',
    fontSize: 11,
    fontFamily: 'var(--font-mono)',
  },
} as const;

export const CHART_GRID_STROKE = 'rgb(255,255,255,0.05)';

export function cycleColor(palette: string[], i: number): string {
  return palette[i % palette.length];
}

/** Compute a coarse severity bucket from a 0-1 score (drift, risk, churn). */
export function severityBucket(score: number): 'stable' | 'shifting' | 'warning' | 'critical' {
  if (score < 0.12) return 'stable';
  if (score < 0.18) return 'shifting';
  if (score < 0.22) return 'warning';
  return 'critical';
}

/** Accent color for a severity bucket. */
export function severityColor(score: number, brand: { accent1: string; accent2: string; warn: string; danger: string }): string {
  if (score < 0.12) return brand.accent2;
  if (score < 0.18) return brand.accent1;
  if (score < 0.22) return brand.warn;
  return brand.danger;
}
