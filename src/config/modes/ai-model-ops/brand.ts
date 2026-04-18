import type { BrandConfig } from '../../types';

const brand: BrandConfig = {
  id: 'ai-model-ops',
  productName: 'Model Performance & Analytics',
  overline: 'Observability',
  headline: 'Signal across 5 production models',
  tagline:
    'A single pane for accuracy, latency and drift across your active LLM fleet. Data refreshes in the background.',
  statusLabel: 'live',
  palette: {
    accent1: '#7c5cff',
    accent2: '#22d3ee',
    ok: '#34d399',
    warn: '#f59e0b',
    danger: '#f87171',
    series: ['#7c5cff', '#22d3ee', '#34d399', '#f59e0b', '#f87171'],
  },
};

export default brand;
