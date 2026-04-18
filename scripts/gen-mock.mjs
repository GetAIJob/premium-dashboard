import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT_DIR = fileURLToPath(new URL('../src/data/mock/', import.meta.url));
mkdirSync(OUT_DIR, { recursive: true });

const DAYS = 90;
const END = new Date('2026-04-18T00:00:00Z');
const iso = (d) => d.toISOString().slice(0, 10);

function seededRng(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function writeMock(name, data) {
  const file = resolve(OUT_DIR, `${name}.json`);
  writeFileSync(file, JSON.stringify(data, null, 2));
  console.log(`wrote ${name}.json`);
}

/* ======================= AI MODEL OPS ======================= */
function genAiModelOps() {
  const rnd = seededRng(42);
  const rndRange = (min, max) => min + rnd() * (max - min);
  const rndInt = (min, max) => Math.floor(rndRange(min, max + 1));

  const MODELS = [
    { id: 'gpt-4o',       label: 'GPT-4o',        color: '#7c5cff', base: { acc: 94.2, lat: 287, cost: 0.012, thr: 1240, stab: 98.1 } },
    { id: 'claude-4-7',   label: 'Claude 4.7',    color: '#22d3ee', base: { acc: 95.8, lat: 312, cost: 0.015, thr: 1120, stab: 99.2 } },
    { id: 'llama-3-70b',  label: 'Llama 3 70B',   color: '#34d399', base: { acc: 91.5, lat: 198, cost: 0.003, thr: 2100, stab: 96.8 } },
    { id: 'mistral-lg',   label: 'Mistral Large', color: '#f59e0b', base: { acc: 92.9, lat: 245, cost: 0.008, thr: 1680, stab: 97.5 } },
    { id: 'gemini-2-5',   label: 'Gemini 2.5',    color: '#f87171', base: { acc: 93.6, lat: 268, cost: 0.009, thr: 1550, stab: 97.9 } },
  ];

  const daily = [];
  const drift = [];
  const anomalies = [];

  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(END);
    d.setUTCDate(END.getUTCDate() - i);
    const k = DAYS - 1 - i;

    const weekly = Math.sin((k / 7) * Math.PI * 2) * 0.03 + 1;
    const seasonal = Math.sin((k / 30) * Math.PI) * 0.05 + 1;
    const volume = Math.round(120_000 * weekly * seasonal + rndRange(-8_000, 16_000));
    const accuracy = +(93.5 + Math.sin(k / 15) * 0.9 + rndRange(-0.4, 0.4)).toFixed(2);
    const latency = Math.round(285 + Math.cos(k / 9) * 18 + rndRange(-10, 14));
    const tokens = Math.round(volume * rndRange(320, 380));
    const errorRate = +(0.45 + Math.sin(k / 11) * 0.12 + rndRange(-0.05, 0.05)).toFixed(3);
    const driftScore = +(0.08 + Math.sin(k / 13) * 0.06 + rndRange(-0.02, 0.04)).toFixed(3);

    daily.push({ date: iso(d), volume, accuracy, latency, tokens, errorRate, driftScore });

    for (const m of MODELS) {
      const n = rndInt(0, 2);
      for (let j = 0; j < n; j++) {
        const mag = +rndRange(0.02, 0.28).toFixed(3);
        const anomaly = mag > 0.22 && rnd() > 0.4;
        drift.push({
          date: iso(d),
          groupId: m.id,
          x: +(m.base.lat + rndRange(-35, 45)).toFixed(1),
          y: +(m.base.acc + rndRange(-1.8, 1.4)).toFixed(2),
          size: Math.round(rndRange(8, 32)),
          score: mag,
          anomaly,
        });
        if (anomaly) {
          anomalies.push({
            date: iso(d),
            groupId: m.id,
            group: m.label,
            type: rnd() > 0.5 ? 'Accuracy drop' : 'Latency spike',
            severity: mag > 0.25 ? 'critical' : 'warning',
            value: +(mag * 100).toFixed(1),
          });
        }
      }
    }
  }

  const comparison = MODELS.map((m) => ({
    id: m.id,
    label: m.label,
    color: m.color,
    accuracy: +(m.base.acc + rndRange(-0.3, 0.3)).toFixed(2),
    latency: Math.round(m.base.lat + rndRange(-8, 10)),
    cost: +m.base.cost.toFixed(4),
    throughput: Math.round(m.base.thr + rndRange(-40, 60)),
    stability: +(m.base.stab + rndRange(-0.4, 0.3)).toFixed(2),
  }));

  return {
    generated: new Date().toISOString(),
    dateRange: { start: daily[0].date, end: daily[daily.length - 1].date, days: DAYS },
    groups: MODELS.map(({ id, label, color }) => ({ id, label, color })),
    series: { daily },
    categorical: { comparison },
    scatter: { drift },
    heatmaps: {},
    anomalies: anomalies.slice(-30),
    kpi: {},
  };
}

/* ======================= SAAS REVENUE ======================= */
function genSaasRevenue() {
  const rnd = seededRng(7);
  const rndRange = (min, max) => min + rnd() * (max - min);

  const daily = [];
  let mrr = 240_000;
  let churn = 3.2;

  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(END);
    d.setUTCDate(END.getUTCDate() - i);
    const k = DAYS - 1 - i;

    // MRR trend: growth + seasonal wobble
    mrr *= 1 + rndRange(-0.001, 0.004);
    const weekly = Math.sin((k / 7) * Math.PI * 2);
    const signups = Math.round(280 + weekly * 40 + rndRange(-24, 32));
    const conversion = +(18.5 + Math.sin(k / 21) * 1.2 + rndRange(-0.8, 0.8)).toFixed(2);
    churn = Math.max(2.2, Math.min(4.6, churn + rndRange(-0.06, 0.06)));

    daily.push({
      date: iso(d),
      mrr: Math.round(mrr),
      signups,
      conversion,
      churn: +churn.toFixed(2),
    });
  }

  // Plan mix (snapshot)
  const planMix = [
    { id: 'starter',  label: 'Starter',  color: '#38bdf8', accounts: 2410 },
    { id: 'growth',   label: 'Growth',   color: '#34d399', accounts: 1640 },
    { id: 'pro',      label: 'Pro',      color: '#a78bfa', accounts: 820 },
    { id: 'enterprise', label: 'Enterprise', color: '#f59e0b', accounts: 145 },
  ];

  // Cohort retention heatmap — 6 cohorts × 12 months
  const cohorts = ['2025-05', '2025-06', '2025-07', '2025-08', '2025-09', '2025-10'];
  const months = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11'];
  const retention = {
    rowLabels: cohorts,
    colLabels: months,
    values: cohorts.map((_, ci) =>
      months.map((_, mi) => {
        if (mi === 0) return 100;
        const decay = 100 * Math.pow(0.96 - (ci * 0.002), mi);
        const noise = rndRange(-1.5, 1.5);
        return +Math.max(40, decay + noise).toFixed(1);
      }),
    ),
  };

  // Alerts / anomalies: pick 12 spikes
  const anomalies = [];
  for (let i = 0; i < 12; i++) {
    const dayIdx = Math.floor(rnd() * DAYS);
    const sev = rnd() > 0.65 ? 'critical' : 'warning';
    const pickType = rnd();
    const type =
      pickType > 0.7 ? 'Signup surge' :
      pickType > 0.4 ? 'Churn spike' :
      'Conversion drop';
    anomalies.push({
      date: daily[dayIdx].date,
      groupId: ['starter', 'growth', 'pro', 'enterprise'][Math.floor(rnd() * 4)],
      group: type.split(' ')[0],
      type,
      severity: sev,
      value: +(rndRange(15, 45)).toFixed(1),
    });
  }
  anomalies.sort((a, b) => a.date.localeCompare(b.date));

  return {
    generated: new Date().toISOString(),
    dateRange: { start: daily[0].date, end: daily[daily.length - 1].date, days: DAYS },
    groups: planMix.map(({ id, label, color }) => ({ id, label, color })),
    series: { daily },
    categorical: { planMix },
    scatter: {},
    heatmaps: { retention },
    anomalies,
    kpi: {},
  };
}

/* ======================= PRODUCT ANALYTICS (stub) ======================= */
function genProductAnalytics() {
  const rnd = seededRng(21);
  const rndRange = (min, max) => min + rnd() * (max - min);
  const daily = [];
  let dau = 18_400;

  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(END);
    d.setUTCDate(END.getUTCDate() - i);
    const k = DAYS - 1 - i;
    dau *= 1 + rndRange(-0.004, 0.008);
    const weekly = Math.sin((k / 7) * Math.PI * 2);
    daily.push({
      date: iso(d),
      dau: Math.round(dau + weekly * 800),
      adoption: +(44 + Math.sin(k / 21) * 4 + rndRange(-1.2, 1.2)).toFixed(2),
      sessionDepth: +(6.2 + Math.sin(k / 14) * 0.4 + rndRange(-0.2, 0.2)).toFixed(2),
      dropOff: +(42 + Math.sin(k / 18) * 3 + rndRange(-1.2, 1.2)).toFixed(2),
    });
  }

  const funnel = [
    { id: 'visit',    label: 'Visit',    color: '#a78bfa', users: 120_000 },
    { id: 'signup',   label: 'Signup',   color: '#22d3ee', users: 38_200 },
    { id: 'activate', label: 'Activate', color: '#34d399', users: 22_400 },
    { id: 'retain',   label: 'Retain',   color: '#f472b6', users: 16_800 },
    { id: 'paid',     label: 'Paid',     color: '#f59e0b', users: 9_340 },
  ];

  return {
    generated: new Date().toISOString(),
    dateRange: { start: daily[0].date, end: daily[daily.length - 1].date, days: DAYS },
    groups: [],
    series: { daily },
    categorical: { funnel },
    scatter: {},
    heatmaps: {},
    anomalies: [],
    kpi: {},
  };
}

/* ======================= EXECUTIVE (stub) ======================= */
function genExecutive() {
  const rnd = seededRng(71);
  const rndRange = (min, max) => min + rnd() * (max - min);
  const daily = [];
  let revenue = 1_400_000;

  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(END);
    d.setUTCDate(END.getUTCDate() - i);
    const k = DAYS - 1 - i;
    revenue *= 1 + rndRange(-0.001, 0.003);
    daily.push({
      date: iso(d),
      revenue: Math.round(revenue),
      growth: +(12 + Math.sin(k / 20) * 2.2 + rndRange(-0.5, 0.5)).toFixed(2),
      burn: +(74 + Math.sin(k / 25) * 3 + rndRange(-1, 1)).toFixed(2),
      nps: Math.round(48 + Math.sin(k / 30) * 4 + rndRange(-2, 2)),
    });
  }

  return {
    generated: new Date().toISOString(),
    dateRange: { start: daily[0].date, end: daily[daily.length - 1].date, days: DAYS },
    groups: [],
    series: { daily },
    categorical: {},
    scatter: {},
    heatmaps: {},
    anomalies: [],
    kpi: {},
  };
}

writeMock('ai-model-ops', genAiModelOps());
writeMock('saas-revenue', genSaasRevenue());
writeMock('product-analytics', genProductAnalytics());
writeMock('executive', genExecutive());
console.log('— done —');
