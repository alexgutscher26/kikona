import { getComponentCatalog } from '../src/utils/catalog.js';

export const KNOWN_COMPONENTS = new Set(getComponentCatalog().map(item => item.key.split('/').pop()));

const isHttpUrl = value => {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password;
  } catch {
    return false;
  }
};

/**
 * @param {any} entry
 * @param {{ componentNames?: Set<string>, imageExists?: (image: string) => boolean, seenUrls?: Set<string> }} [options]
 */
export const validateShowcaseEntry = (
  entry,
  { componentNames = KNOWN_COMPONENTS, imageExists = () => true, seenUrls = new Set() } = {}
) => {
  const errors = [];
  const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
  if (!name || name.length > 80) errors.push('name must be 1–80 characters');

  if (typeof entry?.url !== 'string' || !isHttpUrl(entry.url) || entry.url.length > 300) {
    errors.push('url must be a public http(s) URL');
  } else if (seenUrls.has(entry.url)) {
    errors.push(`url is already in the showcase: ${entry.url}`);
  }

  const using = typeof entry?.using === 'string' ? entry.using.match(/^<([A-Za-z0-9]+) \/>$/) : null;
  if (!using || (!componentNames.has(using[1]) && !entry?.legacy)) {
    errors.push('using must name an existing component, e.g. "<Silk />"');
  }

  if (
    typeof entry?.image !== 'string' ||
    !entry.image.startsWith('/assets/showcase/') ||
    !entry.image.endsWith('.webp') ||
    entry.image.includes('..') ||
    !imageExists(entry.image)
  ) {
    errors.push('image must be an existing /assets/showcase/*.webp file');
  }

  return errors;
};

export const checkShowcase = (entries, options = {}) => {
  const seenUrls = new Set();
  const errors = [];
  entries.forEach((entry, index) => {
    for (const error of validateShowcaseEntry(entry, { ...options, seenUrls })) {
      errors.push(`entry ${index + 1} (${entry?.name || 'unnamed'}): ${error}`);
    }
    if (typeof entry?.url === 'string') seenUrls.add(entry.url);
  });
  return errors;
};
