/**
 * Single source of truth for page metadata (R1). Feeds <head>, canonical, OG/Twitter, the sitemap
 * script (scripts/gen-sitemap.mjs) and JSON-LD for the five indexable URLs.
 * Home values come from the kit-generated GS_HOME (change them in the kit's gs.config.json and
 * re-run gs-apply.mjs --site=premium-dashboard); the four dashboard entries are edited here and
 * validated by the kit's gs-day4.mjs.
 */
import { GS_HOME } from '../gs/gs.generated.ts';

export const ORIGIN = 'https://premium-dashboard.risesitelab.com';
export const SITE_NAME = GS_HOME.siteName;
export const ORG_ID = 'https://risesitelab.com/#organization';
export const WEBSITE_ID = `${ORIGIN}/#website`;
export const HOME_WORK_ID = `${ORIGIN}/#work`;

export interface PageSeo {
  /** Mode id for dashboard pages, 'home' for the overview. */
  id: string;
  /** Clean path with a trailing slash. */
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  ogImageAlt: string;
  /** Short name used in the breadcrumb trail. */
  crumb: string;
}

const og = (name: string) => `${ORIGIN}/og/${name}.png`;

export const HOME_SEO: PageSeo = {
  id: 'home',
  path: '/',
  title: GS_HOME.title,
  description: GS_HOME.description,
  canonical: GS_HOME.canonical,
  ogImage: GS_HOME.ogImage,
  ogImageAlt: GS_HOME.ogImageAlt,
  crumb: 'Home',
};

export const DASHBOARD_SEO: Record<string, PageSeo> = {
  'ai-model-ops': {
    id: 'ai-model-ops',
    path: '/dashboard/ai-model-ops/',
    title: 'Model Performance Analytics — AI Ops Dashboard | GrowthSite',
    description:
      'AI model operations dashboard demo with accuracy, latency, token use, error rate, drift and anomaly detection across five LLM versions. Built by GrowthSite.',
    canonical: `${ORIGIN}/dashboard/ai-model-ops/`,
    ogImage: og('og-premium-dashboard-ai-model-ops'),
    ogImageAlt: 'Model Performance & Analytics dashboard demo: KPI row, inference volume and accuracy chart, model profile radar and drift scatter',
    crumb: 'Model Performance & Analytics',
  },
  'saas-revenue': {
    id: 'saas-revenue',
    path: '/dashboard/saas-revenue/',
    title: 'Revenue & Growth — SaaS Revenue Dashboard Demo | GrowthSite',
    description:
      'SaaS revenue dashboard demo with MRR, new signups, trial conversion, monthly churn, plan mix and cohort retention. A config-driven template by GrowthSite.',
    canonical: `${ORIGIN}/dashboard/saas-revenue/`,
    ogImage: og('og-premium-dashboard-saas-revenue'),
    ogImageAlt: 'Revenue & Growth dashboard demo: MRR and signups chart, plan mix donut and cohort retention heatmap',
    crumb: 'Revenue & Growth',
  },
  'product-analytics': {
    id: 'product-analytics',
    path: '/dashboard/product-analytics/',
    title: 'Product Analytics — Usage Dashboard Demo | GrowthSite',
    description:
      'Product analytics dashboard demo with DAU, feature adoption, session depth and funnel drop-off KPIs, a usage trend and an activation funnel. By GrowthSite.',
    canonical: `${ORIGIN}/dashboard/product-analytics/`,
    ogImage: og('og-premium-dashboard-product-analytics'),
    ogImageAlt: 'Product Analytics dashboard demo: DAU and adoption trend with an activation funnel',
    crumb: 'Product Analytics',
  },
  executive: {
    id: 'executive',
    path: '/dashboard/executive/',
    title: 'Executive Overview — Board KPI Dashboard Demo | GrowthSite',
    description:
      'Executive dashboard demo with revenue, growth rate, burn efficiency and NPS KPIs and a revenue and growth trend in one calm view. Built by GrowthSite.',
    canonical: `${ORIGIN}/dashboard/executive/`,
    ogImage: og('og-premium-dashboard-executive'),
    ogImageAlt: 'Executive Overview dashboard demo: revenue, growth, burn efficiency and NPS with a revenue and growth trend',
    crumb: 'Executive Overview',
  },
};

export const ALL_PAGES: PageSeo[] = [HOME_SEO, ...Object.values(DASHBOARD_SEO)];

/** JSON-LD graph for one dashboard page (home keeps the kit-generated graph). */
export function dashboardJsonLd(p: PageSeo): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': ORG_ID, name: 'GrowthSite', url: 'https://risesitelab.com/' },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${ORIGIN}/`,
        name: SITE_NAME,
        inLanguage: 'en',
        publisher: { '@id': ORG_ID },
      },
      {
        '@type': 'WebPage',
        '@id': `${p.canonical}#webpage`,
        url: p.canonical,
        name: p.title,
        description: p.description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': HOME_WORK_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: p.ogImage, width: 1200, height: 630 },
        image: p.ogImage,
        breadcrumb: { '@id': `${p.canonical}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${p.canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: HOME_SEO.crumb, item: HOME_SEO.canonical },
          { '@type': 'ListItem', position: 2, name: p.crumb, item: p.canonical },
        ],
      },
    ],
  };
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
