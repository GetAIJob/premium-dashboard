import { Gauge } from 'lucide-react';
import DateRangeSelector from '../filters/DateRangeSelector';
import StatusBadge from './StatusBadge';
import ModeSwitcher from './ModeSwitcher';
import { MODES, MODE_ORDER } from '../../../config/modes';

interface Props {
  modeId: string;
  showModeSwitcher?: boolean;
}

export default function DashboardHeader({ modeId, showModeSwitcher = true }: Props) {
  const mode = MODES[modeId];
  const allModes = MODE_ORDER.map((id) => MODES[id]);
  if (!mode) return null;
  return (
    <header className="sticky top-0 z-40 -mx-6 px-6 py-4 border-b border-[--color-border] backdrop-blur-xl bg-[--color-bg-base]/65">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative size-9 rounded-xl glass flex items-center justify-center shrink-0">
            <Gauge className="size-4 text-[--color-accent-1]" strokeWidth={2} />
            <div
              aria-hidden
              className="absolute inset-0 rounded-xl"
              style={{ boxShadow: '0 0 24px -6px color-mix(in srgb, var(--color-accent-1) 45%, transparent)' }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[--color-text-3]">
              {mode.brand.overline}
            </p>
            <h1 className="text-[15px] sm:text-base font-medium tracking-[-0.01em] text-[--color-text-1] truncate">
              {mode.brand.productName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-end">
          <div className="hidden sm:block">
            <StatusBadge label={mode.brand.statusLabel} />
          </div>
          {showModeSwitcher && <ModeSwitcher activeId={mode.id} modes={allModes} />}
          <DateRangeSelector presets={mode.dashboard.rangePresets} />
        </div>
      </div>
    </header>
  );
}
