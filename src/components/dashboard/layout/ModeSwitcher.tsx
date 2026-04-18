import { Check, ChevronDown, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Mode } from '../../../config/types';

interface Props {
  activeId: string;
  modes: Mode[];
}

export default function ModeSwitcher({ activeId, modes }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [open]);

  const active = modes.find((m) => m.id === activeId) ?? modes[0];

  const goto = (id: string) => {
    window.location.href = `/dashboard/${id}`;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass hover:border-[--color-border-hi] transition-colors text-[12px]"
      >
        <span
          className="inline-flex size-5 rounded-full items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${active.brand.palette.accent1}, ${active.brand.palette.accent2})`,
          }}
        >
          <Sparkles className="size-2.5 text-black" strokeWidth={3} />
        </span>
        <span className="text-[--color-text-1] font-medium">{active.brand.productName}</span>
        <ChevronDown className={`size-3.5 text-[--color-text-3] transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[340px] glass glass-hi rounded-2xl p-2"
          >
            <div className="px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[--color-text-3]">
              Dashboard modes
            </div>
            {modes.map((m) => {
              const current = m.id === activeId;
              return (
                <button
                  key={m.id}
                  onClick={() => goto(m.id)}
                  className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                    current ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    className="inline-flex size-6 shrink-0 rounded-lg items-center justify-center mt-0.5"
                    style={{
                      background: `linear-gradient(135deg, ${m.brand.palette.accent1}, ${m.brand.palette.accent2})`,
                    }}
                  >
                    <Sparkles className="size-3 text-black" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[13px] text-[--color-text-1] font-medium">{m.brand.productName}</span>
                      {m.status === 'preview' && (
                        <span className="text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-white/5 text-[--color-text-3] border border-white/10">
                          preview
                        </span>
                      )}
                      {current && <Check className="size-3.5 text-[--color-accent-1] ml-auto" strokeWidth={2.5} />}
                    </span>
                    <span className="block text-[11px] text-[--color-text-3] mt-0.5 leading-relaxed">
                      {m.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
