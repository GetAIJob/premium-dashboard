import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';
import { usePrefersReducedMotion } from '../lib/use-reduced-motion';

const MAX_TILT = 4; // degrees

interface Props {
  className?: string;
  children?: ReactNode;
}

/**
 * Pointer-tracking 3D tilt (capped at ±4°) with a soft radial spotlight that follows the cursor.
 * Under prefers-reduced-motion it renders a plain element: no tilt, no spotlight.
 */
export default function TiltCard({ className = '', children }: Props) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 22, mass: 0.6 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 22, mass: 0.6 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}% ${my}%, color-mix(in srgb, var(--color-accent-1) 22%, transparent), transparent 70%)`;

  if (reduced) return <div className={className}>{children}</div>;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * MAX_TILT);
    rx.set(-(py - 0.5) * 2 * MAX_TILT);
    mx.set(px * 100);
    my.set(py * 100);
    glow.set(1);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    glow.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className={`relative h-full ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight, opacity: glow }}
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
        />
        {children}
      </motion.div>
    </div>
  );
}
