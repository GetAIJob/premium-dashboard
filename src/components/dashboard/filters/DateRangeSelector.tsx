import { useStore } from '@nanostores/react';
import { motion } from 'framer-motion';
import type { DashboardConfig } from '../../../config/types';
import { $range, RANGE_LABEL, setRange, type RangeKey } from './stores';

interface Props {
  presets: DashboardConfig['rangePresets'];
}

export default function DateRangeSelector({ presets }: Props) {
  const range = useStore($range);
  return (
    <div role="radiogroup" aria-label="Date range" className="inline-flex p-0.5 rounded-full glass">
      {presets.map((key) => {
        const active = range === key;
        return (
          <button
            key={key}
            role="radio"
            aria-checked={active}
            onClick={() => setRange(key as RangeKey)}
            className={`relative z-10 px-3.5 py-1.5 text-[12px] font-medium tabular rounded-full transition-colors duration-200 ${
              active ? 'text-[--color-text-1]' : 'text-[--color-text-3] hover:text-[--color-text-2]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="range-pill"
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, color-mix(in srgb, var(--color-accent-1) 28%, transparent), color-mix(in srgb, var(--color-accent-1) 14%, transparent))',
                  boxShadow:
                    'inset 0 0 0 1px color-mix(in srgb, var(--color-accent-1) 35%, transparent), 0 6px 24px -12px var(--color-accent-1)',
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{RANGE_LABEL[key]}</span>
          </button>
        );
      })}
    </div>
  );
}

export { $range, setRange } from './stores';
