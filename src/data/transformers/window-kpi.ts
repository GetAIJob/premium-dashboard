/**
 * Windowing transformer entry point.
 *
 * Most window/KPI logic lives in `lib/dashboard-utils.ts` (recomputeKpi, windowSeries,
 * filterByWindow) because it's consumed by multiple layers (React hooks, Astro page
 * resolvers). This file exists as a stable import target so future adapters can route
 * through the same transformation surface without depending on `lib/*` directly.
 */
export { recomputeKpi, windowSeries, filterByWindow, RANGE_DAYS } from '../../lib/dashboard-utils';
