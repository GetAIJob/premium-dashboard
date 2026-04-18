# Premium Dashboard Skills

Durable reference for Claude Code sessions extending this template or building similar premium analytics products.

---

## When this skill applies

- Building a premium dark-mode analytics dashboard (SaaS, AI ops, fintech, executive)
- Extending the `model-dashboard` template with a new mode / metric / chart type
- Adapting the template for a new client vertical
- Designing a config-driven UI system from scratch

---

## Core pattern: config-first architecture

**The rule:** Everything a buyer might change goes in `config/`. Everything that defines *quality* stays in components.

```
Fixed (quality)         Configurable (brand)      Swappable (mode)
──────────────          ────────────────────      ─────────────────
Design tokens           Palette                   Brand + metrics +
Typography scale        Product name              dashboard config
Motion curves           Tagline                   + dataset
Glass recipe            Status label              = one Mode bundle
Chart axis treatment    KPI definitions
Tooltip style           Section order + span
```

If a future session is editing a component to change a label, colour or section order, they've bypassed the system. Route it back through config.

---

## The Mode Contract (memorize this)

A mode is 4 files + 1 dataset + 1 registry entry:

1. `src/config/modes/<id>/brand.ts` → `BrandConfig`
2. `src/config/modes/<id>/metrics.ts` → `MetricDefinition[]`
3. `src/config/modes/<id>/dashboard.ts` → `DashboardConfig` with `sections: Section[]`
4. `src/data/mock/<id>.json` → `MetricsPayload` (see `types.ts`)
5. Register in `src/config/modes.ts` MODES + MODE_ORDER; add static import in `json-adapter.ts`

No engine code changes to add a mode. If you're touching `DashboardEngine.tsx` to add a mode, stop — the engine only changes for new *chart types*.

---

## KPI system

- Card accepts a `MetricDefinition` + runtime `value` + `delta`
- `MetricDefinition.format` is a string kind (`percent-2`, `ms`, `currency-compact`, …). Never pass a pre-formatted value — let `formatValue(n, kind)` handle it.
- `MetricDefinition.trend: 'up-good' | 'down-good' | 'neutral'` drives delta color (good/bad).
- `MetricDefinition.deltaUnit: 'pp' | 'percent' | 'absolute'` drives how delta is computed and rendered.
- Sparklines are auto-computed from `sparkline.from` + `sparkline.field` on the current window.

```ts
// Example metric definition
{
  id: 'mrr',
  label: 'MRR',
  format: 'currency-compact',
  trend: 'up-good',
  accent: '#34d399',
  deltaUnit: 'percent',
  hint: 'Recurring revenue · end of window',
  sparkline: { from: 'daily', field: 'mrr' },
}
```

Avoid: per-metric bespoke components. If a metric needs a unique visual, it's a chart, not a KPI.

---

## Chart wrapper system

Every chart component follows the same shape:

```tsx
export default function XChart({ dataKey, options }: Props) {
  const { payload, mode, dailyWindowed, anomaliesWindowed } = useDashboard();
  const rows = payload.<kind>[dataKey] ?? [];
  if (rows.length === 0) return <Empty />;
  return (
    <ResponsiveContainer>
      <RechartsPrimitive> ... </RechartsPrimitive>
    </ResponsiveContainer>
  );
}
```

- Read from `useDashboard()` context — never pass data as props.
- Colors come from `mode.brand.palette` (or `var(--color-accent-1)` for CSS var usage).
- Recharts `<ResponsiveContainer>` needs a parent with height — always wrap in `<SectionShell height={...}>`.
- Use `CHART_AXIS` and `CHART_GRID_STROKE` from `lib/chart-helpers.ts` for consistency.
- Tooltip content = glass card with mono figures. Tooltip cursor = thin white line.

### 7 chart types currently in the system

| Type | File | Best for |
|------|------|----------|
| `area-trend` | AreaTrendChart | Time series, dual-axis (volume × rate) |
| `bar-compare` | BarCompareChart | Categorical comparison (funnel, segment) |
| `radar-profile` | RadarProfileChart | Multi-dim entity comparison |
| `scatter-drift` | ScatterDriftChart | Drift / anomaly / risk (position + color) |
| `heatmap` | HeatmapChart | Cohort retention, grid data |
| `donut` | DonutChart | Composition / mix |
| `alert-timeline` | AlertTimeline | Time-positioned events |

---

## Mode-switching pattern

- One static route per mode: `/dashboard/[mode].astro` via `getStaticPaths`
- `ModeSwitcher` navigates with `window.location.href = '/dashboard/<id>'` — full page load, zero client-side routing
- Each mode page injects its palette via inline `<html style="--color-accent-1:...">` in `Base.astro`
- Island props pass `modeId` (string), never full config or payload — islands resolve from the static registry

This beats `?mode=X` because:
- Each URL is independently cacheable
- Initial HTML already has correct palette (no flash)
- No hydration gymnastics

---

## Brand-switching pattern

`palette → CSS vars → components use var()`.

```astro
<!-- Base.astro -->
<html style={paletteToCssVars(mode.brand.palette)}>
```

Then everywhere:

```tsx
<div style={{ color: 'var(--color-accent-1)' }}>
<div className="bg-[--color-accent-1]/10 border-[--color-accent-1]/25">
<div style={{ background: 'color-mix(in srgb, var(--color-accent-1) 28%, transparent)' }}>
```

Never hardcode a hex except inside `brand.ts`. `color-mix()` is the canonical way to add alpha to a CSS var-driven color in v4.

---

## Premium dark analytics design system

| Token | Value |
|-------|-------|
| Background | `#05060a` (obsidian) + palette-driven radial mesh |
| Elevation | `#0a0c13` (panel) — rarely used directly |
| Surface (glass) | `linear-gradient(180deg, rgb(255 255 255 / 0.045), rgb(255 255 255 / 0.015))` + `backdrop-blur(24px)` |
| Border | `rgb(255 255 255 / 0.065)` — 1px only, no shadows |
| Border (hover) | `rgb(255 255 255 / 0.12)` |
| Text 1 | `#e6e8ef` |
| Text 2 | `rgb(230 232 239 / 0.62)` |
| Text 3 | `rgb(230 232 239 / 0.38)` |
| Radii | card 16px · input 10px · pill 9999px |
| Font (UI) | Inter 400/500/600 |
| Font (numerals) | JetBrains Mono 500 tabular |
| Type scale | 11 / 12 / 13 / 14 / 16 / 20 / 28 / 40 |
| Spacing rhythm | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 / 64 |
| Motion curve | `cubic-bezier(0.2, 0.7, 0.2, 1)` for reveal |
| Stagger | 60ms between KPI cards · 40ms between anomaly rows |
| Selection | `rgb(124 92 255 / 0.35)` (brand-agnostic violet) |

### Glass recipe
```css
.glass {
  background-image: linear-gradient(180deg, rgb(255 255 255 / 0.045), rgb(255 255 255 / 0.015));
  border: 1px solid var(--color-border);
  backdrop-filter: blur(24px) saturate(140%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.05);
}
```

### Accent gradient line (top of card)
Adds life without being loud. One line per card:
```html
<div style="background: linear-gradient(90deg, transparent, {accent}99, transparent); height: 1px;" />
```

---

## Astro island performance strategy

| Directive | When |
|-----------|------|
| `client:load` | Interactive controls (date picker, mode switcher). Small payload. |
| `client:visible` | Heavy charts that can SSR cleanly. Skip for Recharts. |
| `client:only="react"` | Any component with Recharts, `useStore` from nanostores at init, or window-only APIs. This is the default for chart islands here. |

**Critical:** Props to `client:only` islands are inlined in the initial HTML. Never pass a dataset or full config through props — pass an id / key and resolve inside the island.

---

## Nano Stores state sync

One store, many subscribers:

```ts
// filters/stores.ts
export const $range = atom<RangeKey>('30d');

// any island
const range = useStore($range);
```

The `DashboardProvider` subscribes once and recomputes windowed data + KPI in a memoized object. Every child chart/KPI reads that object — no prop drilling, one subscription.

Add a new filter:
1. New atom in `filters/stores.ts`
2. New setter + button in a filter component
3. Extend `DashboardProvider` to read + factor into memoized value

---

## How to extend dashboard modes

### For a new client vertical (fintech, crypto, etc.)

1. Identify 4 canonical KPIs for the vertical
2. Identify 1 hero time-series (dual-axis preferred — volume × rate)
3. Identify 1 unique visualization (scatter, heatmap, donut) that signals depth
4. Write `brand.ts` with a palette that signals the vertical (emerald for finance-positive, amber for legacy-tech, etc.)
5. Generate a dataset that matches — don't force the vertical into an AI-ops-shaped payload

### For a client rebrand of an existing mode

Edit only `brand.ts`. Palette + product name + tagline + status label. Zero other changes.

---

## Packaging logic — Lite / Pro / Premium

The template scales to tiers via **config trimming**, not code forks:

### Lite (~Starter tier client)
- Trim `sections` to `['kpis', 'hero-chart']`
- Remove `showModeSwitcher` from header
- Reduce `rangePresets` to `['7d', '30d']`

### Pro
- Keep the AI-ops / SaaS-revenue configurations as-is (current default)
- Full section set, full filter set

### Premium
- Add `insights` sections, `scatter-drift`, `heatmap`
- Enable mode switcher
- Add anomaly panel, alert timeline
- Investor polish: longer copy, larger type scale, more generous section padding (`density: 'comfortable'`)

The same codebase ships all three. Invoice accordingly.

---

## Best practices — making analytics feel expensive

### Typography
- Use tabular figures (`font-variant-numeric: tabular-nums`) for every number. Aligned decimal columns = "serious data product".
- Mono for numerals in KPI cards, axes, deltas. Sans for labels.
- Letter-spacing `-0.01em` on 28+ font sizes; `0.14em–0.18em` on small uppercase labels.

### Color
- Restrained palette: 2 accents + 3 signals (ok/warn/danger). 5 colors total in any chart.
- Never saturate dark backgrounds — drop chart stroke to 90% opacity, area fill under 35% alpha.
- Gradients on area fills fade to 0 at bottom. Top-of-card 1px accent line. Everything else is flat.

### Motion
- Staggered reveal on mount: KPI cards 60ms apart, charts 0-100ms.
- Layout animations on state changes (filter pills, mode swaps) — use `layoutId` + `motion.span`.
- Never bounce. Curve: `cubic-bezier(0.2, 0.7, 0.2, 1)`. Duration 400ms for cards, 700ms for chart mount.

### Data presentation
- Delta arrows always have a direction color (ok/danger/neutral).
- Sparklines never show a full axis — just the shape + a dot on the last value.
- Tooltips are glass cards with the same recipe as main surfaces — consistent language.
- Empty states have a subtle icon, a warm message, and a clear "what to do next" hint.

### Copy tone
- Professional, not corporate. "Signal across 5 production models" > "Monitor your AI".
- No feature-jargon. "Drift & anomaly detection" > "Smart intelligent insights".
- Every section has a 1-sentence subtitle explaining what the viewer is looking at.

### Cues of maturity
- Live status pill with real pulse + clock
- Build timestamp in overview copy ("last build Apr 18, 2026")
- Mode switcher even with 1 mode — signals product system, not page
- Preview-badge pattern for coming-soon verticals — communicates roadmap
- Packages section on landing — communicates productization

---

## Commonly misused patterns (avoid)

| Anti-pattern | Instead |
|--------------|---------|
| Import JSON directly in a component | Use `loadPayload()` from the adapter |
| Hardcode a palette color | `var(--color-accent-1)` or read from `mode.brand.palette` |
| Pass full payload through `client:only` props | Pass `modeId`, resolve inside |
| Per-mode component copies | Generic component + config |
| Inline styles for brand-aware values | CSS variables driven by `Base.astro` |
| Tremor for charts on Tailwind v4 | Recharts + custom cards (Tremor is v3-only) |

---

## Verification checklist before calling a mode "done"

1. `npm run build` clean — no TS errors, no SSR warnings
2. Desktop (1440w) + laptop (1280w) + mobile (390w) screenshots look intentional
3. Date range swap updates every section within 400ms
4. Mode switcher popover shows mode, preview-badge correct
5. No Recharts container size warnings (all charts `client:only="react"`)
6. HTML per page ≤ 20KB (otherwise a large prop leaked into SSR)
7. Empty states render gracefully when a data key is missing

If any of these fail → not shipping.
