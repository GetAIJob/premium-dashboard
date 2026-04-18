# Research — Premium Model Analytics Dashboard

## 1. Information Architecture (top → bottom)

| Zone | Purpose | Component |
|------|---------|-----------|
| Fixed header | Brand + date-range + live-data pulse | `DashboardHeader` |
| KPI row (4) | At-a-glance product-grade metrics | `KpiRow` → `KpiCard × 4` |
| Hero chart | Inference volume + accuracy over time (dual-axis) | `InferenceAccuracyChart` |
| Performance comparison | 5 LLM versions across 5 dimensions | `ModelComparisonChart` |
| Drift (wow factor) | Scatter w/ anomaly clusters + drift magnitude color encoding | `ModelDriftChart` |
| Secondary strip | Anomaly timeline / reliability summary | `AnomalyStrip` |

**UX priorities establishing credibility in the first 2 seconds:**
1. Dark calm canvas → no visual debt
2. KPI row with mono-numeral typography — communicates "this is a data product, not a marketing page"
3. Hero area chart with dual-axis volume/accuracy — immediately shows analytical depth
4. Drift scatter visible on scroll — senior-level data signalling

## 2. Visual System

### Palette (locked)
```
bg-base:      #05060a   (obsidian)
bg-elev:      #0a0c13   (panel)
surface:      rgba(255,255,255,0.035) + backdrop-blur(24px)
border:       rgba(255,255,255,0.065) · thin 1px
border-hi:    rgba(255,255,255,0.12)  · hover / focus

text-1:       #e6e8ef
text-2:       rgba(230,232,239,0.62)
text-3:       rgba(230,232,239,0.38)

accent-1:     #7c5cff   (violet · primary)
accent-2:     #22d3ee   (cyan · data accent / deltas)
ok:           #34d399
warn:         #f59e0b
danger:       #f87171
```

### Typography
- UI: **Inter** (400 / 500 / 600)
- Numerals: **JetBrains Mono** (tabular figures · 500)
- Scale: 11 / 12 / 13 / 14 / 16 / 20 / 28 / 40
- Tracking: `-0.01em` on 28+ · `0` on body

### Rhythm
- Radii: card 16 · input 10 · pill 999
- Spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 / 64
- No shadows. Depth via **1px borders + 1-line inner highlight + subtle glow**.
- Restrained gradients: one mesh on page bg, one subtle glow per card-border.

### Glassmorphism
- `background: linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015))`
- `border: 1px solid rgba(255,255,255,0.065)`
- `backdrop-filter: blur(24px) saturate(140%)`
- `box-shadow: inset 0 1px 0 rgba(255,255,255,0.05)`

### Charts philosophy
- No default Recharts colors. Palette-native stroke + area gradient.
- Grid: horizontal only, `rgba(255,255,255,0.04)` dashed 2,4.
- Axes: 11px mono-digits, text-3 color.
- Tooltip: glass card + mono figures + pill-shape.

## 3. Interaction Logic

- **Single source of truth:** `$dateRange` nano-store (`7d` / `30d` / `90d`).
- **All visualizations subscribe** via `@nanostores/react` — no prop drilling.
- **Hover:** tooltip reveal · data points scale 1→1.4 · line stroke-opacity 0.8→1.
- **Filter change:** `framer-motion` layout animation on KPI numbers + chart re-enter.
- **Mount reveal:** KPI cards staggered 60ms · charts fade+rise after island hydration.

## 4. Astro Island Strategy

| Component | Directive | Reason |
|-----------|-----------|--------|
| `DashboardHeader` | `client:load` | Date controls need immediate interactivity |
| `KpiRow` | `client:load` | Small payload, must sync instantly with store |
| `InferenceAccuracyChart` | `client:visible` | Heavy Recharts bundle — defer |
| `ModelComparisonChart` | `client:visible` | Heavy · below fold |
| `ModelDriftChart` | `client:visible` | Heaviest (scatter + anomaly overlays) |

Result: initial JS payload stays small · each chart hydrates only when it scrolls into view.

## 5. Data Hierarchy

Primary (KPIs): accuracy · latency · tokens · error-rate
Secondary (time-series): inference volume · accuracy trend · drift score · anomaly flag
Tertiary (per-model): 5 versions × {accuracy, latency, cost, throughput, stability}

## 6. Non-Goals

- No mobile-first layout — mobile is simplified but coherent (stacked; 1 column).
- No multi-page app — one standalone `/dashboard` route.
- No backend — all data static JSON, filtered client-side.
- No Tremor — uses Recharts + hand-built cards (Tailwind v4 + Tremor incompatible).
