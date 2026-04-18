import type { BrandPalette, Mode } from '../config/types';
import { MODES, DEFAULT_MODE_ID } from '../config/modes';

/** Resolve active mode from URL search ?mode=..., falling back to default. */
export function resolveModeFromUrl(url: URL | string): Mode {
  const u = typeof url === 'string' ? new URL(url, 'http://local') : url;
  const id = u.searchParams.get('mode') ?? DEFAULT_MODE_ID;
  return MODES[id] ?? MODES[DEFAULT_MODE_ID];
}

/** Build an inline CSS var override string from a brand palette. */
export function paletteToCssVars(p: BrandPalette): string {
  return [
    `--color-accent-1:${p.accent1}`,
    `--color-accent-2:${p.accent2}`,
    `--color-ok:${p.ok}`,
    `--color-warn:${p.warn}`,
    `--color-danger:${p.danger}`,
  ].join(';');
}

/** Build a CSS gradient used in the glass page background. */
export function paletteToBackgroundImage(p: BrandPalette): string {
  return [
    `radial-gradient(1200px 700px at 15% -10%, ${hex(p.accent1, 0.10)}, transparent 60%)`,
    `radial-gradient(900px 600px at 110% 20%, ${hex(p.accent2, 0.06)}, transparent 55%)`,
    'linear-gradient(180deg, rgb(10 12 19 / 0.6), var(--color-bg-base) 50%)',
  ].join(',');
}

function hex(hx: string, alpha: number): string {
  // #RRGGBB → rgb(r g b / a)
  const v = hx.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}
