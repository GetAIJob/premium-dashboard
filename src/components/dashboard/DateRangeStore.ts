import { atom } from 'nanostores';
import type { RangeKey } from '../../types/metrics';

export const $range = atom<RangeKey>('30d');

export const RANGE_DAYS: Record<RangeKey, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
];

export function setRange(r: RangeKey) {
  $range.set(r);
}
