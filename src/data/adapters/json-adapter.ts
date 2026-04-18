import type { MetricsPayload } from '../../config/types';

import aiModelOps from '../mock/ai-model-ops.json';
import saasRevenue from '../mock/saas-revenue.json';
import productAnalytics from '../mock/product-analytics.json';
import executive from '../mock/executive.json';

/** Static registry — keys match `Mode.dataKey`. */
export const PAYLOADS: Record<string, MetricsPayload> = {
  'ai-model-ops': aiModelOps as unknown as MetricsPayload,
  'saas-revenue': saasRevenue as unknown as MetricsPayload,
  'product-analytics': productAnalytics as unknown as MetricsPayload,
  executive: executive as unknown as MetricsPayload,
};

export function loadPayload(dataKey: string): MetricsPayload | null {
  return PAYLOADS[dataKey] ?? null;
}
