import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  height?: number | string;
  className?: string;
}

export default function ChartShell({ title, subtitle, badge, toolbar, children, height = 360, className = '' }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
      className={`glass rounded-2xl p-5 sm:p-6 ${className}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-[15px] font-medium tracking-[-0.005em] text-[--color-text-1]">
              {title}
            </h3>
            {badge}
          </div>
          {subtitle && (
            <p className="text-[12px] text-[--color-text-3] mt-1 leading-relaxed max-w-prose">
              {subtitle}
            </p>
          )}
        </div>
        {toolbar && <div className="flex items-center gap-2 shrink-0">{toolbar}</div>}
      </header>
      <div style={{ height }} className="w-full">
        {children}
      </div>
    </motion.section>
  );
}
