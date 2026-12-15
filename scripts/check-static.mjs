// Build gate (runs after `astro build`): the RAW HTML of every dashboard page (no JS) must contain
// its H1, every metric label, every section title, the "Other modes" links and the synthetic-data line;
// the home page must contain the packages, prices and the About block. Exit 1 on any miss.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const MODES = ['ai-model-ops', 'saas-revenue', 'product-analytics', 'executive'];
const fails = [];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const grab = (file, re) => [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(re)].map((m) => m[1]);
const need = (page, ok, what) => { if (!ok) fails.push(`${page}: missing ${what}`); };

for (const id of MODES) {
  const page = `/dashboard/${id}/`;
  const html = fs.readFileSync(path.join(dist, 'dashboard', id, 'index.html'), 'utf8');
  const t = text(html);
  const brand = fs.readFileSync(path.join(root, `src/config/modes/${id}/brand.ts`), 'utf8');
  const productName = brand.match(/productName:\s*'([^']+)'/)[1];
  need(page, (html.match(/<h1[\s>]/g) || []).length === 1, 'exactly one <h1>');
  const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
  need(page, h1 === productName, `H1 "${productName}" (found "${h1}")`);
  for (const label of grab(`src/config/modes/${id}/metrics.ts`, /label:\s*'([^']+)'/g)) need(page, t.includes(label), `metric label "${label}"`);
  for (const title of grab(`src/config/modes/${id}/dashboard.ts`, /\n\s+title:\s*'([^']+)'/g)) need(page, t.includes(title), `section title "${title}"`);
  for (const other of MODES.filter((m) => m !== id)) need(page, html.includes(`href="/dashboard/${other}/"`), `link to ${other}`);
  need(page, html.includes('href="/"'), 'link to template overview');
  need(page, html.includes('aria-current="page"'), 'aria-current on the current mode');
  need(page, /Synthetic 90-day sample data/.test(t), 'synthetic-data line');
  need(page, /What this dashboard tracks/.test(t), '"What this dashboard tracks"');
  need(page, /aria-busy="true"/.test(html), 'aria-busy wrapper');
  need(page, /<noscript>[\s\S]*needs JavaScript/.test(html), 'noscript line');
}

const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const ht = text(home);
need('/', (home.match(/<h1[\s>]/g) || []).length === 1, 'exactly one <h1>');
for (const w of ['Lite', 'Pro', 'Premium', 'From $1,200', 'From $2,500', 'From $4,500+']) need('/', ht.includes(w), `"${w}"`);
for (const w of ['Starter', 'Growth plan', 'Enterprise']) if (ht.includes(w)) fails.push(`/: forbidden package name "${w}"`);
const about = home.match(/<section[^>]*aria-labelledby="about-build-title"[\s\S]*?<\/section>/);
need('/', !!about, 'About block');
if (about) {
  const words = text(about[0]).trim().split(/\s+/).length;
  if (words < 150 || words > 200) fails.push(`/: About block has ${words} words (need 150-200)`);
}

if (fails.length) {
  console.error('check-static FAILED:\n' + fails.map((f) => ' - ' + f).join('\n'));
  process.exit(1);
}
console.log(`check-static OK: ${MODES.length} dashboards + home`);
