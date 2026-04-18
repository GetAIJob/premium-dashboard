import { atom } from 'nanostores';

export type RangeKey = '7d' | '30d' | '90d';

export const $range = atom<RangeKey>('30d');

export const RANGE_LABEL: Record<RangeKey, string> = {
  '7d': '7D',
  '30d': '30D',
  '90d': '90D',
};

export function setRange(r: RangeKey) {
  $range.set(r);
}
