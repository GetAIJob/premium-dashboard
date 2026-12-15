import { useDashboard } from '../core/DashboardProvider';
import { useMemo, useState } from 'react';
import { usePrefersReducedMotion } from '../../../lib/use-reduced-motion';

interface Options {
  scaleLabel?: string;
}

interface Props {
  dataKey: string;
  options?: Options;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(c1: number[], c2: number[], t: number) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)].map((x) => Math.round(x));
}

function hexToRgb(h: string) {
  const v = h.replace('#', '');
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}

const CARD_BASE = [12, 14, 21];
const LIGHT = [255, 255, 255];
const DARK = [0, 0, 0];

function lum([r, g, b]: number[]) {
  const f = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a: number[], b: number[]) {
  const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (h + 0.05) / (l + 0.05);
}
/** Pick the label colour (light or dark) with the higher contrast on the blended cell colour. */
function labelColor(rgb: number[], alpha: number) {
  const blended = rgb.map((c, i) => Math.round(c * alpha + CARD_BASE[i] * (1 - alpha)));
  return ratio(blended, LIGHT) >= ratio(blended, DARK) ? '#fff' : '#000';
}

export default function HeatmapChart({ dataKey, options = {} }: Props) {
  const { payload, mode } = useDashboard();
  const reduced = usePrefersReducedMotion();
  const grid = payload.heatmaps[dataKey];
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);

  const cool = useMemo(() => hexToRgb(mode.brand.palette.accent2), [mode.brand.palette.accent2]);
  const warm = useMemo(() => hexToRgb(mode.brand.palette.accent1), [mode.brand.palette.accent1]);

  if (!grid) {
    return (
      <div className="flex items-center justify-center min-h-[280px] text-[12px] text-(color:--color-text-3)">
        No heatmap data for this mode
      </div>
    );
  }

  const { rowLabels, colLabels, values } = grid;
  const flat = values.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);
  const span = Math.max(max - min, 0.0001);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 min-h-[280px] overflow-auto" tabIndex={0} role="region" aria-label="Cohort retention table, scrollable">
        <table className="w-full min-w-[480px] text-[11px]">
          <thead>
            <tr>
              <th className="text-left font-normal text-(color:--color-text-3) w-20"><span className="sr-only">Cohort</span></th>
              {colLabels.map((c) => (
                <th
                  key={c}
                  className="font-normal tabular text-(color:--color-text-3) px-1 pb-2 text-center"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowLabels.map((rlabel, ri) => (
              <tr key={rlabel}>
                <td className="pr-2 text-(color:--color-text-2) tabular">{rlabel}</td>
                {colLabels.map((_, ci) => {
                  const v = values[ri][ci];
                  const t = (v - min) / span;
                  const [r, g, b] = lerpColor(cool, warm, 1 - t);
                  const active = hover?.r === ri && hover?.c === ci;
                  return (
                    <td
                      key={ci}
                      className="p-[2px]"
                      onMouseEnter={() => setHover({ r: ri, c: ci })}
                      onMouseLeave={() => setHover(null)}
                    >
                      <div
                        className="relative rounded-md h-8 flex items-center justify-center transition-transform"
                        style={{
                          background: `rgb(${r} ${g} ${b} / ${0.35 + t * 0.55})`,
                          color: labelColor([r, g, b], 0.35 + t * 0.55),
                          outline: active ? '1px solid rgb(255 255 255 / 0.25)' : 'none',
                          transform: active && !reduced ? 'scale(1.04)' : 'none',
                        }}
                      >
                        <span className="tabular text-[11px] font-semibold">
                          {v.toFixed(0)}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-(color:--color-border) text-[11px] text-(color:--color-text-3)">
        <span className="tabular">min {min.toFixed(0)} · max {max.toFixed(0)}</span>
        <div className="flex items-center gap-2">
          <span>{options.scaleLabel ?? 'value'}</span>
          <div
            className="h-1.5 w-28 rounded-full"
            style={{
              background: `linear-gradient(90deg, rgb(${cool.join(' ')}), rgb(${warm.join(' ')}))`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
