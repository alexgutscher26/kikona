import { KIT_VARIANTS } from './kit.js';

export const KIT_SHARE_LIMIT = 60;
const KEY_PATTERN = /^[A-Za-z]+\/[A-Za-z0-9]+$/;

export const normalizeKitItems = keys =>
  [...new Set((Array.isArray(keys) ? keys : []).filter(key => typeof key === 'string' && KEY_PATTERN.test(key)))].slice(
    0,
    KIT_SHARE_LIMIT
  );

export const buildKitSharePath = (keys, variant = 'TS-TW') => {
  const items = normalizeKitItems(keys);
  const params = new URLSearchParams();
  if (items.length) params.set('items', items.join(','));
  params.set('variant', KIT_VARIANTS.includes(variant) ? variant : 'TS-TW');
  return `/kit?${params.toString()}`;
};

export const buildKitShareUrl = (keys, variant, origin = typeof window === 'undefined' ? '' : window.location.origin) =>
  `${origin.replace(/\/$/, '')}${buildKitSharePath(keys, variant)}`;

export const parseKitSearch = search => {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const items = normalizeKitItems((params.get('items') || '').split(','));
  const requested = params.get('variant');
  return {
    items,
    variant: KIT_VARIANTS.includes(requested) ? requested : 'TS-TW'
  };
};
