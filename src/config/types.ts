import type { ComponentType } from 'react';

/* ---------------- Brand ---------------- */

export interface BrandPalette {
  accent1: string;
  accent2: string;
  ok: string;
  warn: string;
  danger: string;
  /** Series palette (used by charts, KPI accents, legend dots) */
  series: string[];
}

export interface BrandConfig {
  /** Internal id — used for routing, data-folder lookup */
  id: string;
  /** Product name shown in header & metadata */
  productName: string;
  /** Short overline above the product name */
  overline: string;
  /** Headline for the /dashboard overview */
  headline: string;
  /** Subhead under the headline */
  tagline: string;
  /** Status label ("live", "streaming", "beta") */
  statusLabel: string;
  /** Optional client / company name for white-label shells */
  client?: string;
  palette: BrandPalette;
}

/* ---------------- Metrics ---------------- */

export type MetricFormatter =
  | 'number'
  | 'compact'
  | 'currency'
  | 'currency-compact'
  | 'percent-0'
  | 'percent-2'
  | 'percent-3'
  | 'ms'
  | 'plain';

export type TrendDirection = 'up-good' | 'down-good' | 'neutral';

export interface MetricDefinition {
  id: string;
  label: string;
  unit?: string;
  format: MetricFormatter;
  trend: TrendDirection;
  /** Accent color (from brand.palette.series or explicit). */
  accent: string;
  /** How delta is expressed in the card. */
  deltaUnit?: 'percent' | 'absolute' | 'pp';
  /** Short tooltip/help copy */
  hint?: string;
  /** Grouping label in nav */
  group?: string;
  /** JSON path in series (e.g. "daily.accuracy") */
  sparkline?: { from: string; field: string };
}

/* ---------------- Dashboard sections ---------------- */

export type SectionSpan = 'full' | 'half' | 'third' | 'two-thirds';

export type ChartType =
  | 'area-trend'
  | 'bar-compare'
  | 'radar-profile'
  | 'scatter-drift'
  | 'heatmap'
  | 'donut'
  | 'alert-timeline';

export interface ChartBinding {
  type: ChartType;
  /** Key into MetricsPayload.series / categorical / scatter — mode-specific */
  dataKey: string;
  /** Optional secondary key (for dual-axis area) */
  secondaryKey?: string;
  /** Chart-type-specific options */
  options?: Record<string, unknown>;
}

export type SectionBase = {
  id: string;
  title?: string;
  subtitle?: string;
  badge?: { label: string; tone?: 'accent' | 'danger' | 'warn' | 'muted' };
  span: SectionSpan;
  rangeAware?: boolean;
};

export type Section =
  | (SectionBase & { type: 'kpi-row'; kpiIds: string[] })
  | (SectionBase & { type: 'chart'; chart: ChartBinding })
  | (SectionBase & { type: 'insights'; insightKey: 'anomalies' | 'highlights' | 'alerts' })
  | (SectionBase & { type: 'custom'; component: ComponentType<Record<string, unknown>> });

export interface DashboardConfig {
  /** Ordered section list */
  sections: Section[];
  /** Page-level layout rail width */
  maxWidth?: number;
  /** Whether to show the mode switcher in the header */
  showModeSwitcher?: boolean;
  /** Default date range */
  defaultRange: '7d' | '30d' | '90d';
  /** Available date range presets */
  rangePresets: Array<'7d' | '30d' | '90d'>;
  /** Density — controls card padding + type scale */
  density: 'comfortable' | 'compact';
}

/* ---------------- Navigation ---------------- */

export interface NavItem {
  id: string;
  label: string;
  /** Href is optional — used when the item leads to a real page. Otherwise acts as a scroll anchor. */
  href?: string;
  /** Inactive items render dimmed; useful for "coming soon" sections */
  disabled?: boolean;
}

export interface NavigationConfig {
  items: NavItem[];
  activeId: string;
}

/* ---------------- Mode ---------------- */

/** A mode is the full bundle of brand + dashboard + metrics + dataset */
export interface Mode {
  id: string;
  brand: BrandConfig;
  navigation: NavigationConfig;
  metrics: MetricDefinition[];
  dashboard: DashboardConfig;
  /** Path to the mock JSON (imported in config/modes.ts and wired into resolver). */
  dataKey: string;
  /** Used in the showcase: "Completed" modes render live; stubs show a "Coming soon" card */
  status: 'live' | 'preview';
  description: string;
}

/* ---------------- Data payload contract ---------------- */

export interface SeriesPoint {
  date: string;
  [k: string]: number | string;
}

export interface CategoryRow {
  id: string;
  label: string;
  color?: string;
  [k: string]: number | string | undefined;
}

export interface ScatterPoint {
  date: string;
  groupId: string;
  x: number;
  y: number;
  size: number;
  score?: number;
  anomaly?: boolean;
  [k: string]: unknown;
}

export interface Anomaly {
  date: string;
  groupId: string;
  group: string;
  type: string;
  severity: 'warning' | 'critical';
  value: number;
}

export interface KpiRaw {
  value: number;
  delta: number;
}

export interface MetricsPayload {
  generated: string;
  dateRange: { start: string; end: string; days: number };
  /** Optional list of groups (e.g., models, products, segments) */
  groups?: Array<{ id: string; label: string; color: string }>;
  /** Time-series datasets keyed by name. */
  series: Record<string, SeriesPoint[]>;
  /** Categorical / per-group datasets. */
  categorical: Record<string, CategoryRow[]>;
  /** Scatter/drift datasets. */
  scatter: Record<string, ScatterPoint[]>;
  /** Heatmap datasets: rows × columns grid */
  heatmaps: Record<string, { rowLabels: string[]; colLabels: string[]; values: number[][] }>;
  /** Anomaly list. */
  anomalies: Anomaly[];
  /** Raw KPI values keyed by metric id. */
  kpi: Record<string, KpiRaw>;
}
