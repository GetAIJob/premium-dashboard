/**
 * The three sellable packages — ONE naming system (Lite / Pro / Premium) and the only place
 * prices live. Change a `priceLabel` here and rebuild: the home page, README and checks follow.
 * Prices are page text only (no Offer / price markup).
 */
export interface Pkg {
  id: 'lite' | 'pro' | 'premium';
  name: 'Lite' | 'Pro' | 'Premium';
  /** Displayed as the second line of the card. */
  priceLabel: string;
  /** Owner-approved positioning descriptor (short). */
  descriptor: string;
  /** Owner-approved "who it is for" sentence. */
  audience: string;
  summary: string;
  bullets: string[];
  /** CTA button label (an arrow is appended in the markup). */
  cta: string;
  /** Studio contact deep link: pre-fills the #contact form (service, budget, project, tier). */
  ctaHref: string;
  recommended?: boolean;
}

const contactLink = (budget: string, tier: string) =>
  `https://risesitelab.com/?service=saas&budget=${budget}&project=premium-dashboard&tier=${tier}#contact`;

export const PACKAGES: Pkg[] = [
  {
    id: 'lite',
    name: 'Lite',
    priceLabel: 'From $1,200',
    descriptor: 'The MVP Launchpad',
    cta: 'Start with Lite',
    ctaHref: contactLink('saas-mvp-growth', 'lite'),
    audience: 'Ideal for founders validating a product or pitching investors who need clean, high-trust data presentation fast.',
    summary: 'One dashboard page · 4 KPIs · 2 charts · responsive · client branding.',
    bullets: ['1 page', '4 KPI cards', '2 charts', 'Light/dark', 'Brand palette swap'],
  },
  {
    id: 'pro',
    name: 'Pro',
    priceLabel: 'From $2,500',
    descriptor: 'The Scale Engine',
    cta: 'Choose Pro',
    ctaHref: contactLink('saas-mvp-growth', 'pro'),
    audience: 'Built for established products that need deep user workflows and filtering states.',
    summary: '2-4 sections · multiple chart types · filters · animations · live-data ready.',
    bullets: ['Multi-section', 'Filter engine', 'Framer Motion', 'Mock or API adapter', 'Per-mode config'],
    recommended: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    priceLabel: 'From $4,500+',
    descriptor: 'The Flagship',
    cta: 'Scope Premium',
    ctaHref: contactLink('saas-scale', 'premium'),
    audience: 'Tailored for data-heavy platforms that need custom visualization and role-based views.',
    summary: 'Advanced viz · anomaly panels · forecasting-ready · investor-grade polish.',
    bullets: ['Drift + scatter', 'Anomaly insights', 'Forecast scaffold', 'Custom storytelling', 'White-label shell'],
  },
];

export const PRICE_NOTE =
  'Prices are starting points for a studio build, quoted in USD. Custom illustrations, complex role permissions or live front-end code delivery can raise the final quote.';

export const CONTACT_URL = 'https://risesitelab.com/#contact';
export const STUDIO_URL = 'https://risesitelab.com/';
