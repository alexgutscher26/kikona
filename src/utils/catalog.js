import { componentManifest } from '../constants/componentManifest.js';

export const toSlug = value => value.replace(/\s+/g, '-').toLowerCase();

/**
 * The catalogue is the generated manifest (see `scripts/generateManifest.js`), so the sidebar,
 * the registry, the SEO routes and the landing picks can never disagree about which components
 * exist. The manifest also lists hidden components for the registry; they are filtered here so
 * they stay out of the app, the sitemap and the landing surfaces until published.
 */
export const getComponentCatalog = () => componentManifest.filter(item => !item.hidden);
