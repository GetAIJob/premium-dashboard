# CLAUDE.md — model-dashboard (Premium Analytics Template System)

Reusable, config-driven premium analytics template. One engine renders four verticals (AI ops · SaaS revenue · product analytics · executive). Sellable in Lite / Pro / Premium tiers.

---

## North Star

**Never hardcode. Always config-drive.** Any label, color, section order or metric change should be a single-file edit in `src/config/modes/<id>/`. If you find yourself editing component internals to change a label, that's a smell.

---

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Astro 6 (latest; plan said "Astro 5" — treat as shorthand for modern Astro 5+) | Static + islands |
| UI runtime | React 19 via `@astrojs/react` | Widest lib support |
| Styling | Tailwind CSS v4 + CSS-first `@theme` | No JS config file |
| Charts | Recharts 3 | Tremor is Tailwind v3-only — dropped per plan's Tailwind v4 requirement |
| Motion | Framer Motion | Layout animations + stagger |
| State | Nano Stores + `@nanostores/react` | Zero-boilerplate sync across islands |
| Icons | Lucide React | |

`tsconfig.json` extends `astro/tsconfigs/strict`. Strict TS everywhere.

---

## Architecture

```
src/
├── config/                            ← all mode-facing configuration
│   ├── types.ts                       BrandConfig, MetricDefinition, Section, Mode, MetricsPayload
│   ├── navigation.ts                  default nav taxonomy
│   ├── modes.ts                       MODES registry (single source of truth for active mode)
│   ├── index.ts                       barrel — import from here
│   └── modes/<mode-id>/
│       ├── brand.ts                   palette, product name, tagline, status label
│       ├── metrics.ts                 MetricDefinition[] for this mode
│       └── dashboard.ts               section list, filters, density, range presets
│
├── data/
│   ├── mock/<mode-id>.json            per-mode MetricsPayload
│   ├── adapters/json-adapter.ts       static registry loader (dataKey → payload)
│   └── transformers/window-kpi.ts     re-exports from lib/dashboard-utils
│
├── lib/
│   ├── formatters.ts                  formatValue(n, kind) — single formatting surface
│   ├── chart-helpers.ts               CHART_AXIS, CHART_GRID_STROKE, severityBucket
│   ├── dashboard-utils.ts             recomputeKpi, windowSeries, filterByWindow
│   └── config-helpers.ts              paletteToCssVars, paletteToBackgroundImage
│
├── components/dashboard/
│   ├── core/
│   │   ├── DashboardProvider.tsx      context: mode + payload + windowed data + KPI
│   │   ├── DashboardEngine.tsx        renders sections via `section.type` dispatch
│   │   ├── SectionShell.tsx           glass card with title/subtitle/badge/toolbar
│   │   └── ChartCard.tsx              alias → SectionShell
│   ├── kpi/
│   │   ├── KpiCard.tsx                pure props-driven
│   │   ├── KpiRow.tsx                 reads config + context, renders cards
│   │   └── Sparkline.tsx
│   ├── charts/
│   │   ├── AreaTrendChart.tsx         dual-axis area + line
│   │   ├── BarCompareChart.tsx        horizontal / vertical bar
│   │   ├── RadarProfileChart.tsx      N-dimension radar (invertible)
│   │   ├── ScatterDriftChart.tsx      color-by-score + anomaly rings
│   │   ├── HeatmapChart.tsx           custom SVG/CSS grid, cool→warm scale
│   │   ├── DonutChart.tsx             centered total label
│   │   └── AlertTimeline.tsx          time-positioned anomaly pins
│   ├── filters/
│   │   ├── stores.ts                  $range nano store
│   │   └── DateRangeSelector.tsx      segmented pill + layoutId animation
│   ├── insights/
│   │   ├── AnomalyStrip.tsx           list of recent anomalies
│   │   └── InsightPanel.tsx           dispatch anomalies | alerts | highlights
│   ├── layout/
│   │   ├── DashboardHeader.tsx        sticky glass header
│   │   ├── StatusBadge.tsx            live pulse + clock
│   │   └── ModeSwitcher.tsx           popover, navigates to /dashboard/<id>
│   └── states/
│       ├── LoadingSkeleton.tsx
│       └── EmptyState.tsx
│
├── layouts/Base.astro                 injects palette CSS vars + bg gradient from brand
├── pages/
│   ├── index.astro                    showcase landing (hero + 4 modes + 3 packages)
│   └── dashboard/[mode].astro         static route per mode (getStaticPaths)
├── styles/theme.css                   Tailwind v4 @theme + glass utilities
├── docs/
│   ├── research.md                    v1 research doc
│   └── system.md                      template engine architecture
└── scripts/gen-mock.mjs               generates all 4 mock datasets (seed = deterministic)
```

---

## The Mode Contract

A mode is 4 files + 1 dataset + 1 registry entry:

1. `src/config/modes/<id>/brand.ts` — `BrandConfig`
2. `src/config/modes/<id>/metrics.ts` — `MetricDefinition[]`
3. `src/config/modes/<id>/dashboard.ts` — `DashboardConfig` with `sections: Section[]`
4. `src/data/mock/<id>.json` — `MetricsPayload`
5. Register in `src/config/modes.ts`

That's it. No engine code changes. Section order, chart types, KPI selection, filters, density — all in `dashboard.ts`.

---

## Data Contract

Every payload must satisfy `MetricsPayload` (`src/config/types.ts`):

```ts
{
  generated: ISO,
  dateRange: { start, end, days },
  groups?: [{ id, label, color }],          // models, plans, segments
  series: { daily: [{ date, ...metrics }], ... },  // time series keyed by name
  categorical: { <key>: [{ id, label, color?, ...fields }] },
  scatter: { <key>: [{ date, groupId, x, y, size, score?, anomaly? }] },
  heatmaps: { <key>: { rowLabels, colLabels, values } },
  anomalies: [{ date, groupId, group, type, severity, value }],
  kpi: {}                                   // optional — recomputed client-side
}
```

KPIs are recomputed in `lib/dashboard-utils.ts::recomputeKpi` based on the current window — payload KPIs are never trusted directly.

---

## Theming — how palette swap works

`BrandPalette` lives in `brand.ts`:

```ts
palette: {
  accent1, accent2, ok, warn, danger, series: [...]
}
```

`layouts/Base.astro` reads the mode's palette and injects CSS vars on `<html style="...">`:

```
--color-accent-1, --color-accent-2, --color-ok, --color-warn, --color-danger
```

Every component reads these via `var(--color-accent-1)` or `color-mix(in srgb, var(--color-accent-1) 28%, transparent)`. Zero JS palette logic in components — the DOM itself carries the brand.

Page background gradient is also computed from the palette via `paletteToBackgroundImage`.

---

## Astro Island Strategy

| Component | Hydration | Why |
|-----------|-----------|-----|
| `DashboardHeader` | `client:load` | Date controls + mode switcher need immediate interactivity |
| `DashboardEngine` | `client:only="react"` | Recharts can't SSR (ResponsiveContainer needs DOM). Also lets the whole dashboard code-split into one lazy chunk per route |

Props to `client:only` islands are serialized into HTML. **Never pass heavy payload through props** — resolve from `modeId` inside the island using the static `json-adapter` import.

---

## Nano Stores Sync

`$range` in `components/dashboard/filters/stores.ts` is the single source of truth for the date window. `DashboardProvider` subscribes with `useStore($range)` and recomputes `dailyWindowed`, `anomaliesWindowed`, `kpi` whenever it changes. All chart/KPI components read from the provider context — zero prop drilling.

---

## How to...

### Add a new mode (client vertical)

```bash
# 1. Copy a reference mode
cp -r src/config/modes/ai-model-ops src/config/modes/<new-id>

# 2. Edit brand.ts (palette, product name, tagline)
# 3. Edit metrics.ts (4-8 MetricDefinition entries)
# 4. Edit dashboard.ts (sections array)
# 5. Create mock data
#    - Option A: extend scripts/gen-mock.mjs with a generator
#    - Option B: hand-author src/data/mock/<new-id>.json
#    - In either case, match the MetricsPayload shape in types.ts

# 6. Register
#    - Add import + entry in src/config/modes.ts MODES map
#    - Add id to MODE_ORDER array

# 7. Add static import in src/data/adapters/json-adapter.ts
```

### Rebrand an existing mode for a client

Edit one file: `src/config/modes/<id>/brand.ts`. That's it. Palette swap propagates through CSS vars; product name / tagline / status label update in the header.

### Toggle a section

In `src/config/modes/<id>/dashboard.ts`, remove/add from the `sections` array or reorder. No other code changes.

### Add a new chart type

1. Create `src/components/dashboard/charts/<NewChart>.tsx` — consume `useDashboard()`, render inside the Recharts container.
2. Add `<new-type>` to the `ChartType` union in `src/config/types.ts`.
3. Add a switch case in `DashboardEngine.tsx::RenderSection`.

### Change density / layout max width

Edit the mode's `dashboard.ts` — `density` and `maxWidth` fields on `DashboardConfig`.

---

## Sellable Packages

The architecture scales to three commercial tiers without code forks:

| Package | Scope | Config levers |
|---------|-------|---------------|
| **Lite** | 1 section (kpi-row) + 1 chart, brand swap | Trim `dashboard.sections` to 2 |
| **Pro** | 2-4 sections, filters, animations, multiple chart types | Full current AI-ops / SaaS configurations |
| **Premium** | All Pro + anomaly insights, drift scatter, heatmaps, custom sections | Adds `insights` sections and enables scatter-drift + heatmap + radar-profile |

See README for buyer-facing framing.

---

## Build & Deploy

```bash
npm run dev       # vite dev + HMR
npm run build     # static output to dist/ — generates 1 landing + N mode pages
npm run preview   # serve dist on :4321

# Regenerate all mock datasets (deterministic seeds per mode)
node scripts/gen-mock.mjs

# Deploy dist/ to Cloudflare Pages project `premium-dashboard`
CLOUDFLARE_API_TOKEN=$TOKEN CLOUDFLARE_ACCOUNT_ID=$ACCOUNT \
  npx wrangler pages deploy dist/ --project-name=premium-dashboard --branch=main
```

Live: https://premium-dashboard.risesitelab.com/

---

## Git Workflow

- Feature branch: `feature/premium-dashboard`
- Main: v1 (single-mode dashboard snapshot before template refactor)
- Merges into main after QA + deploy verification

---

## Do / Don't

### Do
- Add new features via config first, then components if needed.
- Keep chart components generic — they read from `useDashboard()` + options bag.
- Use CSS vars (`var(--color-accent-1)`) for brand colors so palette swap works.
- Use `color-mix(in srgb, var(--color-accent-1) X%, transparent)` for alpha blends.
- Run `node scripts/gen-mock.mjs` after changing payload shape or adding a mode.

### Don't
- Pass heavy objects through Astro island props (they get inlined in HTML).
- Import mock JSON directly in component code — use the adapter.
- Hardcode hex colors in components — always reference `mode.brand.palette` or a CSS var.
- Add a chart type without updating `ChartType` union in `types.ts` and `DashboardEngine` switch.

---

## Known trade-offs

- **Tailwind v4 + Tremor:** Tremor v3.18 requires Tailwind v3's plugin system; incompatible with v4's CSS-first `@theme`. Chose v4 + Recharts + hand-built cards to preserve Lumen parity and bypass the conflict.
- **Static routes per mode:** Simpler than client-side mode swap. Adds ~12KB HTML per mode but each page hydrates a single shared JS chunk.
- **Product-analytics + Executive stubs:** Fully config-driven and renderable, but intentionally minimal — one hero chart + KPI row. Proves the engine extends cleanly.
