import { createElement, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './use-reduced-motion';

const STRIP = ['initial', 'animate', 'exit', 'transition', 'layout', 'layoutId', 'whileHover', 'whileTap', 'variants'];

/** Plain-element stand-ins for `motion.*`: no frame-loop work at all (framer schedules rAF on mount). */
const plain: Record<string, any> = new Proxy(
  {},
  {
    get: (_t, tag: string) =>
      forwardRef<any, any>((props, ref) => {
        const rest: Record<string, unknown> = {};
        for (const k of Object.keys(props)) if (!STRIP.includes(k)) rest[k] = props[k];
        return createElement(tag, { ...rest, ref });
      }),
  },
);

/** `motion` normally; plain elements under prefers-reduced-motion (so nothing animates or ticks). */
export function useMotion(): typeof motion {
  return (usePrefersReducedMotion() ? plain : motion) as typeof motion;
}
