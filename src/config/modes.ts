import type { Mode } from './types';
import { DEFAULT_NAVIGATION } from './navigation';

// AI Model Ops
import aiBrand from './modes/ai-model-ops/brand';
import aiMetrics from './modes/ai-model-ops/metrics';
import aiDashboard from './modes/ai-model-ops/dashboard';

// SaaS Revenue
import saasBrand from './modes/saas-revenue/brand';
import saasMetrics from './modes/saas-revenue/metrics';
import saasDashboard from './modes/saas-revenue/dashboard';

// Product Analytics (preview)
import paBrand from './modes/product-analytics/brand';
import paMetrics from './modes/product-analytics/metrics';
import paDashboard from './modes/product-analytics/dashboard';

// Executive (preview)
import execBrand from './modes/executive/brand';
import execMetrics from './modes/executive/metrics';
import execDashboard from './modes/executive/dashboard';

export const DEFAULT_MODE_ID = 'ai-model-ops';

export const MODES: Record<string, Mode> = {
  'ai-model-ops': {
    id: 'ai-model-ops',
    brand: aiBrand,
    metrics: aiMetrics,
    dashboard: aiDashboard,
    navigation: DEFAULT_NAVIGATION,
    dataKey: 'ai-model-ops',
    status: 'live',
    description:
      'AI / Model Performance — accuracy · latency · tokens · error rate · drift · anomaly detection across 5 LLM versions.',
  },
  'saas-revenue': {
    id: 'saas-revenue',
    brand: saasBrand,
    metrics: saasMetrics,
    dashboard: saasDashboard,
    navigation: DEFAULT_NAVIGATION,
    dataKey: 'saas-revenue',
    status: 'live',
    description:
      'SaaS Revenue & Growth — MRR · new signups · trial conversion · logo churn · plan mix · cohort retention.',
  },
  'product-analytics': {
    id: 'product-analytics',
    brand: paBrand,
    metrics: paMetrics,
    dashboard: paDashboard,
    navigation: DEFAULT_NAVIGATION,
    dataKey: 'product-analytics',
    status: 'preview',
    description:
      'Product Analytics — DAU/WAU/MAU · feature adoption · session depth · funnel drop-off · usage heatmap.',
  },
  executive: {
    id: 'executive',
    brand: execBrand,
    metrics: execMetrics,
    dashboard: execDashboard,
    navigation: DEFAULT_NAVIGATION,
    dataKey: 'executive',
    status: 'preview',
    description:
      'Executive Overview — revenue · growth · burn efficiency · NPS · reliability · forecast / risk summary.',
  },
};

export const MODE_ORDER: string[] = ['ai-model-ops', 'saas-revenue', 'product-analytics', 'executive'];
