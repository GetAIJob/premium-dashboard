// Writes public/sitemap.xml from src/config/seo.ts (the single source for the 5 indexable URLs).
// lastmod = build date (today, never in the future). Run by `npm run build`.
import fs from 'node:fs';
import { ALL_PAGES } from '../src/config/seo.ts';

const today = new Date().toISOString().slice(0, 10);
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ALL_PAGES.map((p) => `  <url>\n    <loc>${p.canonical}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap: ${ALL_PAGES.length} URLs, lastmod ${today}`);
