import type { MetricFormatter } from '../config/types';

const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const nf3 = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const cur = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function fmtNumber(n: number, digits = 0): string {
  return digits === 0 ? nf0.format(n) : digits === 2 ? nf2.format(n) : nf3.format(n);
}

export function fmtCompact(n: number, digits = 2): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(digits)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(digits)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(digits)}K`;
  return `${n.toFixed(digits === 0 ? 0 : digits)}`.replace(/\.00$/, '');
}

export function fmtCurrency(n: number): string {
  return cur.format(n);
}

export function fmtCurrencyCompact(n: number, digits = 2): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(digits)}B`;
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(digits)}M`;
  if (abs >= 1e3) return `$${(n / 1e3).toFixed(digits)}K`;
  return `$${n.toFixed(0)}`;
}

export function fmtPercent(n: number, digits = 2): string {
  return `${n.toFixed(digits)}%`;
}

export function fmtMs(n: number): string {
  return `${Math.round(n)} ms`;
}

export function fmtDelta(delta: number, unit: 'percent' | 'absolute' | 'pp' = 'absolute', digits = 2): string {
  const sign = delta > 0 ? '+' : '';
  if (unit === 'percent') return `${sign}${delta.toFixed(digits)}%`;
  if (unit === 'pp') return `${sign}${delta.toFixed(digits)} pp`;
  const abs = Math.abs(delta);
  if (abs < 1 && abs > 0) return `${sign}${delta.toFixed(digits)}`;
  return `${sign}${fmtNumber(delta, abs < 10 ? 2 : 0)}`;
}

export function fmtDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatValue(value: number, kind: MetricFormatter): string {
  switch (kind) {
    case 'number':       return fmtNumber(value, 0);
    case 'compact':      return fmtCompact(value, 2);
    case 'currency':     return fmtCurrency(value);
    case 'currency-compact': return fmtCurrencyCompact(value, 2);
    case 'percent-0':    return fmtPercent(value, 0);
    case 'percent-2':    return fmtPercent(value, 2);
    case 'percent-3':    return fmtPercent(value, 3);
    case 'ms':           return fmtMs(value);
    case 'plain':
    default:             return String(value);
  }
}
