import { useId, type ReactNode } from 'react';
import type { SectionBase } from '../../../config/types';
import { useMotion } from '../../../lib/motion';

interface Props {
  title?: SectionBase['title'];
  subtitle?: SectionBase['subtitle'];
  badge?: SectionBase['badge'];
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
  height?: number | string;
  /** Data-derived text alternative for the chart body (see lib/describe.ts). */
  summary?: string;
}

const badgeTone: Record<NonNullable<SectionBase['badge']>['tone'] & string, string> = {
  accent: 'bg-(--color-accent-1)/10 text-[color-mix(in_srgb,var(--color-accent-1)_72%,white)] border-(color:--color-accent-1)/25',
  danger: 'bg-(--color-danger)/10 text-(color:--color-danger) border-(color:--color-danger)/25',
  warn: 'bg-(--color-warn)/10 text-(color:--color-warn) border-(color:--color-warn)/25',
  muted: 'bg-white/5 text-(color:--color-text-2) border-white/10',
};

export default function SectionShell({
  title,
  subtitle,
  badge,
  toolbar,
  children,
  className = '',
  height,
  summary,
}: Props) {
  const uid = useId();
  const titleId = `${uid}-t`;
  const descId = `${uid}-d`;
  const M = useMotion();
  const body = height ? (
    <div style={{ height }} className="w-full">
      {children}
    </div>
  ) : (
    children
  );
  return (
    <M.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
      className={`glass rounded-2xl p-5 sm:p-6 ${className}`}
      aria-labelledby={title ? titleId : undefined}
    >
      {(title || toolbar) && (
        <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
          {(title || subtitle) && (
            <div className="min-w-0">
              {title && (
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 id={titleId} className="text-sm sm:text-[15px] font-medium tracking-[-0.005em] text-(color:--color-text-1)">
                    {title}
                  </h3>
                  {badge && (
                    <span
                      className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full border ${
                        badgeTone[badge.tone ?? 'accent']
                      }`}
                    >
                      {badge.label}
                    </span>
                  )}
                </div>
              )}
              {subtitle && (
                <p className="text-[12px] text-(color:--color-text-3) mt-1 leading-relaxed max-w-prose">{subtitle}</p>
              )}
            </div>
          )}
          {toolbar && <div className="flex items-center gap-2 shrink-0">{toolbar}</div>}
        </header>
      )}
      {summary ? (
        <div role="figure" aria-labelledby={titleId} aria-describedby={descId}>
          <p id={descId} className="sr-only">
            {summary}
          </p>
          {body}
        </div>
      ) : (
        body
      )}
    </M.section>
  );
}
