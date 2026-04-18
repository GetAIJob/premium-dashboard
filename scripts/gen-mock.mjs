import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const seed = 42;
let _s = seed;
const rnd = () => {
  _s = (_s * 9301 + 49297) % 233280;
  return _s / 233280;
};
const rndRange = (min, max) => min + rnd() * (max - min);
const rndInt = (min, max) => Math.floor(rndRange(min, max + 1));

const MODELS = [
  { id: 'gpt-4o',       label: 'GPT-4o',        color: '#7c5cff', base: { acc: 94.2, lat: 287, cost: 0.012, thr: 1240, stab: 98.1 } },
  { id: 'claude-4-7',   label: 'Claude 4.7',    color: '#22d3ee', base: { acc: 95.8, lat: 312, cost: 0.015, thr: 1120, stab: 99.2 } },
  { id: 'llama-3-70b',  label: 'Llama 3 70B',   color: '#34d399', base: { acc: 91.5, lat: 198, cost: 0.003, thr: 2100, stab: 96.8 } },
  { id: 'mistral-lg',   label: 'Mistral Large', color: '#f59e0b', base: { acc: 92.9, lat: 245, cost: 0.008, thr: 1680, stab: 97.5 } },
  { id: 'gemini-2-5',   label: 'Gemini 2.5',    color: '#f87171', base: { acc: 93.6, lat: 268, cost: 0.009, thr: 1550, stab: 97.9 } },
];

const DAYS = 90;
const END = new Date('2026-04-18T00:00:00Z');

const iso = (d) => d.toISOString().slice(0, 10);

const daily = [];
const drift = [];
const anomalies = [];

for (let i = DAYS - 1; i >= 0; i--) {
  const d = new Date(END);
  d.setUTCDate(END.getUTCDate() - i);
  const dayIdx = DAYS - 1 - i;

  // base wave + weekly + small noise
  const weekly = Math.sin((dayIdx / 7) * Math.PI * 2) * 0.03 + 1;
  const seasonal = Math.sin((dayIdx / 30) * Math.PI) * 0.05 + 1;

  const volume = Math.round(120_000 * weekly * seasonal + rndRange(-8_000, 16_000));
  const accuracy = +(93.5 + Math.sin(dayIdx / 15) * 0.9 + rndRange(-0.4, 0.4)).toFixed(2);
  const latency = Math.round(285 + Math.cos(dayIdx / 9) * 18 + rndRange(-10, 14));
  const tokens = Math.round(volume * rndRange(320, 380));
  const errorRate = +(0.45 + Math.sin(dayIdx / 11) * 0.12 + rndRange(-0.05, 0.05)).toFixed(3);
  const errors = Math.round(volume * (errorRate / 100));
  const driftScore = +(0.08 + Math.sin(dayIdx / 13) * 0.06 + rndRange(-0.02, 0.04)).toFixed(3);

  daily.push({ date: iso(d), volume, accuracy, latency, tokens, errors, errorRate, driftScore });

  // 1-2 drift points per day per model
  for (const m of MODELS) {
    const n = rndInt(0, 2);
    for (let k = 0; k < n; k++) {
      const driftMag = +(rndRange(0.02, 0.28)).toFixed(3);
      const isAnomaly = driftMag > 0.22 && rnd() > 0.4;
      drift.push({
        date: iso(d),
        modelId: m.id,
        x: +(m.base.lat + rndRange(-35, 45)).toFixed(1),
        y: +(m.base.acc + rndRange(-1.8, 1.4)).toFixed(2),
        size: Math.round(rndRange(8, 32)),
        drift: driftMag,
        anomaly: isAnomaly,
      });
      if (isAnomaly) {
        anomalies.push({
          date: iso(d),
          modelId: m.id,
          model: m.label,
          type: rnd() > 0.5 ? 'accuracy-drop' : 'latency-spike',
          severity: driftMag > 0.25 ? 'critical' : 'warning',
          value: +(driftMag * 100).toFixed(1),
        });
      }
    }
  }
}

// KPI summary — derived from last 30 days
const last30 = daily.slice(-30);
const prev30 = daily.slice(-60, -30);
const avg = (arr, k) => arr.reduce((s, x) => s + x[k], 0) / arr.length;
const sum = (arr, k) => arr.reduce((s, x) => s + x[k], 0);

const accNow = avg(last30, 'accuracy');
const accPrev = avg(prev30, 'accuracy');
const latNow = avg(last30, 'latency');
const latPrev = avg(prev30, 'latency');
const tokNow = sum(last30, 'tokens');
const tokPrev = sum(prev30, 'tokens');
const errNow = avg(last30, 'errorRate');
const errPrev = avg(prev30, 'errorRate');

const kpi = {
  accuracy:  { value: +accNow.toFixed(2), delta: +((accNow - accPrev)).toFixed(2), unit: '%' },
  latency:   { value: Math.round(latNow), delta: Math.round(latNow - latPrev), unit: 'ms' },
  tokens:    { value: tokNow, delta: +(((tokNow - tokPrev) / tokPrev) * 100).toFixed(2), unit: 'tokens', deltaUnit: '%' },
  errorRate: { value: +errNow.toFixed(3), delta: +(errNow - errPrev).toFixed(3), unit: '%' },
};

// Per-model comparison
const comparison = MODELS.map((m) => ({
  id: m.id,
  model: m.label,
  color: m.color,
  accuracy: +(m.base.acc + rndRange(-0.3, 0.3)).toFixed(2),
  latency: Math.round(m.base.lat + rndRange(-8, 10)),
  cost: +(m.base.cost).toFixed(4),
  throughput: Math.round(m.base.thr + rndRange(-40, 60)),
  stability: +(m.base.stab + rndRange(-0.4, 0.3)).toFixed(2),
}));

const data = {
  generated: new Date().toISOString(),
  dateRange: { start: daily[0].date, end: daily[daily.length - 1].date, days: DAYS },
  models: MODELS.map(({ id, label, color }) => ({ id, label, color })),
  kpi,
  daily,
  comparison,
  drift,
  anomalies: anomalies.slice(-30),
};

const out = fileURLToPath(new URL('../src/data/mock_metrics.json', import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 2));
console.log(`wrote ${out} · ${daily.length} days · ${drift.length} drift pts · ${anomalies.length} anomalies`);
