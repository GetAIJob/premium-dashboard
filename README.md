# Premium Analytics Template System

A reusable, config-driven analytics dashboard layer for SaaS and AI products. Built to attach to client products that need serious reporting without serious engineering.

**Live:** https://premium-dashboard.risesitelab.com/

---

## What this is

One engine. Four verticals. Three tiers.

- **AI / Model Performance** — accuracy · latency · tokens · error rate · drift · anomaly detection
- **SaaS Revenue & Growth** — MRR · signups · trial conversion · churn · plan mix · cohort retention
- **Product Analytics** — DAU · feature adoption · session depth · funnel drop-off (preview)
- **Executive Overview** — revenue · growth · burn efficiency · NPS (preview)

Each mode ships its own palette, metrics, sections and dataset. The engine is shared.

---

## Who it's for

- **AI startups** showcasing model reliability to buyers and investors
- **SaaS founders** who need a revenue pane that doesn't look like Mixpanel
- **B2B products** adding premium analytics as a paid upgrade
- **Agencies** shipping white-label reporting to clients
- **Internal ops teams** standardizing executive metrics
- **Investor reporting** where the visual standard matters

---

## Sellable packages

| Tier | Scope | Ideal for |
|------|-------|-----------|
| **Lite** | 1 page · 4 KPI cards · 2 charts · responsive · branded | Validation dashboards, internal tools |
| **Pro** | 2–4 sections · multiple chart types · filters · animation · client branding · mock / API adapter | Product analytics add-ons, client-facing reports |
| **Premium** | Advanced visualization · anomaly panels · forecasting-ready · investor-grade polish | Flagship analytics modules in premium products |

Package names are Lite / Pro / Premium only. Starting prices (USD) live in one place, `src/config/packages.ts`; edit there and rebuild to change them on the page.

Adapting between tiers is trimming the `sections` array — not a rebuild.

---

## Tech

- **Astro 6** (latest) · React 19 islands · TypeScript strict
- **Tailwind CSS v4** with CSS-first `@theme` — no JS config
- **Recharts** for visualization (Tremor dropped due to v4 incompatibility)
- **Framer Motion** for layout transitions + stagger
- **Nano Stores** for cross-island state sync
- Static output · deployed on Cloudflare Pages

---

## Add a new mode (5 minutes)

```bash
# 1. Copy a reference mode
cp -r src/config/modes/ai-model-ops src/config/modes/my-client

# 2. Edit 3 files:
#    - src/config/modes/my-client/brand.ts      ← palette, product name
#    - src/config/modes/my-client/metrics.ts    ← KPI definitions
#    - src/config/modes/my-client/dashboard.ts  ← sections + layout

# 3. Generate data (or hand-author)
#    Add a generator in scripts/gen-mock.mjs + run `node scripts/gen-mock.mjs`
#    Outputs src/data/mock/my-client.json

# 4. Register the mode
#    - Add import + entry in src/config/modes.ts
#    - Add static import in src/data/adapters/json-adapter.ts

# 5. Ship
npm run build
```

That's the whole adaptation workflow. See `CLAUDE.md` for the full contract.

---

## Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Static build to `dist/` — 1 landing + N mode pages |
| `npm run preview` | Serve `dist/` at `:4321` |
| `node scripts/gen-mock.mjs` | Regenerate all 4 mock datasets deterministically |

---

## Routes

```
/                                  showcase landing
/dashboard/ai-model-ops            AI Model Performance & Analytics
/dashboard/saas-revenue            Revenue & Growth
/dashboard/product-analytics       Product Analytics (preview)
/dashboard/executive               Executive Overview (preview)
```

---

## Architecture overview

```
src/
├── config/           ← mode-facing: brand, metrics, dashboard, modes registry
├── data/             ← mock datasets + adapter + transformers
├── lib/              ← formatters, chart helpers, window/KPI logic, config helpers
├── components/dashboard/
│   ├── core/         ← DashboardEngine, Provider, SectionShell
│   ├── kpi/          ← KpiCard, KpiRow, Sparkline
│   ├── charts/       ← 7 chart types (Area, Bar, Radar, Scatter, Donut, Heatmap, Timeline)
│   ├── filters/      ← DateRangeSelector + $range nano store
│   ├── insights/     ← AnomalyStrip, InsightPanel
│   ├── layout/       ← DashboardHeader, ModeSwitcher, StatusBadge
│   └── states/       ← EmptyState, LoadingSkeleton
├── layouts/Base.astro
├── pages/
│   ├── index.astro               landing
│   └── dashboard/[mode].astro    dynamic route per mode
└── styles/theme.css              Tailwind v4 @theme + glass utilities
```

Full architecture notes in `CLAUDE.md` · design system + engine contract in `docs/system.md`.

---

## Design language

Premium dark analytics — calm, mathematically elegant, expensive. Reference benchmarks: Vercel Analytics, Stripe Dashboard, Linear.

- Deep obsidian background (`#05060a`) with subtle palette-driven radial mesh
- Glass surfaces with 1px borders + inset highlight (no drop shadows)
- Inter for UI · JetBrains Mono for all numerals
- Restrained motion — stagger + layout animations, no bouncy gimmicks
- Thin borders, generous whitespace, chart clarity above decoration

---

## Next extensions

Obvious additions — the architecture is ready:

- Live data adapters (replace `json-adapter` with REST / streaming)
- White-label shell — client logo slot + domain-level branding
- Export-ready reporting (PDF snapshots)
- Forecasting module (add `forecast` to ChartType union)
- User roles / permission views (gate sections by role config)

---

## License

Proprietary. Built by [GrowthSite Lab](https://risesitelab.com).
