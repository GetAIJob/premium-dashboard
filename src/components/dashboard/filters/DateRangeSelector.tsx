import { useStore } from '@nanostores/react';
import { motion } from 'framer-motion';
import type { DashboardConfig } from '../../../config/types';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';
import { $range, RANGE_LABEL, setRange, type RangeKey } from './stores';

interface Props {
  presets: DashboardConfig['rangePresets'];
}

const ACTIVE_BG =
  'linear-gradient(180deg, color-mix(in srgb, var(--color-accent-1) 28%, transparent), color-mix(in srgb, var(--color-accent-1) 14%, transparent))';
const ACTIVE_SHADOW =
  'inset 0 0 0 1px color-mix(in srgb, var(--color-accent-1) 35%, transparent), 0 6px 24px -12px var(--color-accent-1)';

export default function DateRangeSelector({ presets }: Props) {
  const range = useStore($range);
  const reduced = usePrefersReducedMotion();
  return (
    <div role="group" aria-label="Date range" className="inline-flex p-0.5 rounded-full glass">
      {presets.map((key) => {
        const active = range === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => setRange(key as RangeKey)}
            className={`relative z-10 inline-flex items-center justify-center min-h-8 pointer-coarse:min-h-11 px-3.5 text-[12px] font-medium tabular rounded-full transition-colors duration-200 ${
              active ? 'text-(color:--color-text-1)' : 'text-(color:--color-text-3) hover:text-(color:--color-text-2)'
            }`}
          >
            {active &&
              (reduced ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  style={{ background: ACTIVE_BG, boxShadow: ACTIVE_SHADOW }}
                />
              ) : (
                <motion.span
                  aria-hidden="true"
                  layoutId="range-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: ACTIVE_BG, boxShadow: ACTIVE_SHADOW }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              ))}
            <span className="relative">{RANGE_LABEL[key]}</span>
          </button>
        );
      })}
    </div>
  );
}

export { $range, setRange } from './stores';
