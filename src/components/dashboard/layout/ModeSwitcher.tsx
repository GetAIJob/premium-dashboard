import { Check, ChevronDown, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';
import type { Mode } from '../../../config/types';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';

interface Props {
  activeId: string;
  modes: Mode[];
}

/** Disclosure: a button toggles a list of real links (trailing-slash URLs, crawlable). */
export default function ModeSwitcher({ activeId, modes }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onPointer);
    return () => window.removeEventListener('pointerdown', onPointer);
  }, [open]);

  // Move focus into the panel (current mode first) when it opens.
  useEffect(() => {
    if (!open) return;
    const links = ref.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
    const current = ref.current?.querySelector<HTMLAnchorElement>('a[aria-current="page"]');
    (current ?? links?.[0])?.focus();
  }, [open]);

  const active = modes.find((m) => m.id === activeId) ?? modes[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  // Tab leaving the whole widget closes the panel.
  const onBlur = (e: React.FocusEvent) => {
    if (open && !ref.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
  };

  const panelBody = (
    <>
      <p className="px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-(color:--color-text-3)">Dashboard modes</p>
      <ul>
        {modes.map((m) => {
          const current = m.id === activeId;
          return (
            <li key={m.id}>
              <a
                href={`/dashboard/${m.id}/`}
                aria-current={current ? 'page' : undefined}
                className={`w-full text-left flex items-start gap-3 px-3 py-2.5 min-h-11 rounded-xl transition-colors ${
                  current ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-6 shrink-0 rounded-lg items-center justify-center mt-0.5"
                  style={{ background: `linear-gradient(135deg, ${m.brand.palette.accent1}, ${m.brand.palette.accent2})` }}
                >
                  <Sparkles className="size-3 text-black" strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[13px] text-(color:--color-text-1) font-medium">{m.brand.productName}</span>
                    {m.status === 'preview' && (
                      <span className="text-[10px] uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-white/5 text-(color:--color-text-3) border border-white/10">
                        preview
                      </span>
                    )}
                    {current && <Check aria-hidden="true" className="size-3.5 text-(color:--color-accent-1) ml-auto" strokeWidth={2.5} />}
                  </span>
                  <span className="block text-[11px] text-(color:--color-text-3) mt-0.5 leading-relaxed">{m.description}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
  const panelClass =
    'absolute right-0 top-[calc(100%+8px)] z-50 w-[min(340px,calc(100vw-48px))] glass glass-hi rounded-2xl p-2 bg-(--color-bg-elev)';

  return (
    <div className="relative" ref={ref} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Dashboard mode: ${active.brand.productName}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 px-3 min-h-9 pointer-coarse:min-h-11 rounded-full glass hover:border-(color:--color-border-hi) transition-colors text-[12px]"
      >
        <span
          aria-hidden="true"
          className="inline-flex size-5 rounded-full items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${active.brand.palette.accent1}, ${active.brand.palette.accent2})` }}
        >
          <Sparkles className="size-2.5 text-black" strokeWidth={3} />
        </span>
        <span className="text-(color:--color-text-1) font-medium">{active.brand.productName}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-3.5 text-(color:--color-text-3) motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}
          strokeWidth={2}
        />
      </button>

      {reduced ? (
        open && (
          <div id={panelId} className={panelClass}>
            {panelBody}
          </div>
        )
      ) : (
        <AnimatePresence>
          {open && (
            <motion.div
              id={panelId}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className={panelClass}
            >
              {panelBody}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
