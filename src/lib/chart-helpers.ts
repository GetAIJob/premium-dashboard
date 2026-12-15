/** Solid tokens matching theme.css (--color-text-2 / --color-text-3) so SVG text keeps >= 4.5:1. */
export const CHART_TEXT_2 = '#b4b6be';
export const CHART_TEXT_3 = '#8e919a';

export const CHART_AXIS = {
  tickLine: false,
  axisLine: false,
  stroke: CHART_TEXT_3,
  tick: {
    fill: CHART_TEXT_3,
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

export interface RadarDim {
  key: string;
  label: string;
  invert?: boolean;
}

/** Normalise categorical rows to 0-100 per dimension (inverted dimensions flipped) for the radar. */
export function toRadar(rows: Array<Record<string, unknown>>, dims: RadarDim[]) {
  return dims.map((d) => {
    const vals = rows.map((r) => Number(r[d.key]) || 0);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(max - min, 0.0001);
    const row: Record<string, number | string> = { dimension: d.label };
    for (const r of rows) {
      const norm = (((Number(r[d.key]) || 0) - min) / span) * 100;
      row[String(r.id)] = +(d.invert ? 100 - norm : norm).toFixed(1);
    }
    return row;
  });
}
