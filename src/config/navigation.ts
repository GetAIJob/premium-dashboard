import type { NavigationConfig } from './types';

/**
 * Default navigation shared across modes. Keep the taxonomy stable — any mode that wants
 * a bespoke nav can override at the mode level.
 */
export const DEFAULT_NAVIGATION: NavigationConfig = {
  activeId: 'overview',
  items: [
    { id: 'overview', label: 'Overview', href: '#overview' },
    { id: 'performance', label: 'Performance', href: '#performance' },
    { id: 'usage', label: 'Usage', href: '#usage' },
    { id: 'reliability', label: 'Reliability', href: '#reliability' },
    { id: 'forecast', label: 'Forecast', disabled: true },
    { id: 'alerts', label: 'Alerts', href: '#alerts' },
  ],
};
