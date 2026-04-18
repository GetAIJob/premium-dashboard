import { useStore } from '@nanostores/react';
import { motion } from 'framer-motion';
import { Activity, Gauge } from 'lucide-react';
import { useEffect, useState } from 'react';
import { $range, RANGE_OPTIONS, setRange } from './DateRangeStore';

export default function DashboardHeader() {
  const range = useStore($range);
  const [now, setNow] = useState('');

  useEffect(() => {
    const update = () =>
      setNow(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      );
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-40 -mx-6 px-6 py-4 border-b border-[--color-border] backdrop-blur-xl bg-[--color-bg-base]/65">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative size-9 rounded-xl glass flex items-center justify-center">
            <Gauge className="size-4 text-[--color-accent-1]" strokeWidth={2} />
            <div
              aria-hidden
              className="absolute inset-0 rounded-xl"
              style={{
                boxShadow: '0 0 24px -6px rgb(124 92 255 / 0.45)',
              }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[--color-text-3]">
              Observability
            </p>
            <h1 className="text-[15px] sm:text-base font-medium tracking-[-0.01em] text-[--color-text-1] truncate">
              Model Performance & Analytics
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass">
            <span className="relative flex items-center justify-center size-2">
              <span className="absolute inline-flex size-2 rounded-full bg-[--color-ok] opacity-70 animate-ping" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[--color-ok]" />
            </span>
            <Activity className="size-3 text-[--color-text-2]" strokeWidth={2.25} />
            <span className="text-[11px] tabular text-[--color-text-2]">live · {now}</span>
          </div>

          <div
            role="radiogroup"
            aria-label="Date range"
            className="inline-flex p-0.5 rounded-full glass relative"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.key;
              return (
                <button
                  key={opt.key}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setRange(opt.key)}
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
                          'linear-gradient(180deg, rgb(124 92 255 / 0.28), rgb(124 92 255 / 0.14))',
                        boxShadow: 'inset 0 0 0 1px rgb(124 92 255 / 0.35), 0 6px 24px -12px rgb(124 92 255 / 0.9)',
                      }}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
