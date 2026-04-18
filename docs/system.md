# System — Template Engine Architecture

Reusable premium analytics template. One engine, many dashboards.

## 1. Fixed vs Configurable vs Swappable

| Layer | Status | Why |
|-------|--------|-----|
| Design tokens (radii, spacing, blur, glass recipe, motion curves) | **Fixed** | Locks the quality bar. Consistency = credibility. |
| Brand palette (accent-1 / accent-2 / ok / warn / danger) | **Configurable** | Client rebranding via CSS var overrides from `brand.ts`. |
| Product name, tagline, logo mark | **Configurable** | Per-mode `brand.ts`. |
| KPI definitions (id, label, accessor, formatter, trend direction, color) | **Configurable** | `metrics.ts` per mode. |
| Chart components (AreaChart, RadarChart, ScatterChart, BarChart, HeatmapChart) | **Fixed API / Swappable instance** | Same generic components accept config; add new chart types by extending. |
| Sections (order, visibility, grid span) | **Configurable** | `dashboard.ts` — `sections: Section[]` array; reorder, toggle, resize. |
| Filters (date range, segmented filter, search) | **Swappable** | Each section can opt into filters by id. |
| Mock data shape | **Contract** | Each mode implements `MetricsPayload` contract via adapter. |
| Mode (the full bundle: brand + dashboard + metrics + data) | **Swappable** | `modes.ts` exports `MODES` map. Active mode resolved from `?mode=` or default. |

## 2. Config Surface

```
config/
├── brand.ts        — name, tagline, palette, fonts, logo mark
├── dashboard.ts    — section list + layout + filters
├── metrics.ts      — KPI definitions, chart → metric mappings
├── navigation.ts   — header links, breadcrumbs (optional)
├── modes.ts        — MODES registry; active mode resolver
└── index.ts        — re-exports active config (single import site)
```

**Single source of truth:** every component imports from `config` — never from JSON or hardcoded strings.

## 3. Mode Contract

A mode is a bundle of 4 files:

```
config/modes/<mode-id>/
├── brand.ts       — BrandConfig
├── dashboard.ts   — DashboardConfig  (sections, layout)
├── metrics.ts     — MetricsConfig    (KPIs, chart mappings)
└── data.ts        — static import of mock/<mode-id>.json + adapter invocation
```

Plus its dataset:

```
data/mock/<mode-id>.json
```

To add a new mode: drop 4 files + 1 JSON + register in `modes.ts`. No engine changes.

## 4. Theming

Design tokens live in `styles/theme.css` under `@theme` (Tailwind v4). Brand overrides are applied at runtime by the root layout via inline `style` attribute on `<html>`:

```html
<html style="--color-accent-1: #7c5cff; --color-accent-2: #22d3ee; ...">
```

This keeps the engine single-build and allows any mode to recolor without rebuild.

## 5. Data Contract

Every mode produces a `MetricsPayload`:

```ts
{
  generated: string;
  dateRange: { start: string; end: string; days: number };
  series: Record<string, SeriesPoint[]>;  // named time series
  categorical: Record<string, CategoryRow[]>;  // categorical datasets
  scatter: Record<string, ScatterPoint[]>;  // scatter datasets
  anomalies: Anomaly[];
  kpi: Record<string, KpiRaw>;  // keyed by metric.id
}
```

Adapters normalize raw source → payload. Transformers (windowing, rolling-avg) run at render time via `lib/dashboard-utils.ts`.

## 6. Section Composition

A section is:

```ts
{
  id: string;
  type: 'kpi-row' | 'chart' | 'insights' | 'custom';
  title?: string;
  subtitle?: string;
  badge?: string;
  span: 'full' | 'half' | 'third' | 'two-thirds';
  chart?: { type: 'area' | 'radar' | 'scatter' | 'bar' | 'heatmap'; dataKey: string; config: ChartConfig };
  kpiIds?: string[];  // for kpi-row
  filters?: FilterId[];
}
```

The engine renders `sections[]` in order, mapping `type` → component. Reordering the array reorders the page.

## 7. Extension Model — Adding a New Mode

1. Copy a reference mode folder under `config/modes/<new-id>/`.
2. Edit `brand.ts`, `metrics.ts`, `dashboard.ts`.
3. Drop your data at `src/data/mock/<new-id>.json`.
4. Register the mode in `config/modes.ts`.
5. Ship.

No engine code changes. No component rewrites.

## 8. Commercial Positioning

One artifact, many deliverables:

| Vertical | Branding | Metrics |
|----------|----------|---------|
| AI Ops | Accent violet + cyan | Accuracy · Latency · Tokens · Errors · Drift |
| SaaS Product | Accent emerald + sky | MRR · Signups · Conversion · Churn · Retention |
| Fintech | Accent amber + sapphire | Volume · Decline · Fraud · ARPU · Settlement |
| Internal Ops | Client brand | Client-defined |

Each mode ships as an independently valuable dashboard, but the underlying engine is reused at near-zero marginal cost.

## 9. What Future Sessions Need to Know

See project `CLAUDE.md` for conventions. The one-liner: **never hardcode — always config-drive**.
