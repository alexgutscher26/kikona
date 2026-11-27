/**
 * Preset sharing and memory.
 *
 * A preset is the set of props that differ from a demo's defaults. It is
 * encoded into `?preset=` as base64url JSON so a whole configuration travels
 * in one short parameter instead of one query key per prop. Values are
 * re-validated against the demo's defaults when decoded, so a hand-edited link
 * can never inject unknown keys or wrong types.
 */

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_JSON_LENGTH = 6000;
const STORAGE_PREFIX = 'kinora:props:';
const COLOR_POOL = ['#a855f7', '#22d3ee', '#f472b6', '#f59e0b', '#34d399', '#60a5fa', '#fb7185', '#c084fc'];

const isPrimitive = value => typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';

export const isHexColor = value =>
  typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);

const toBase64Url = value => {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = value => {
  const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/**
 * Only values that survive a URL round-trip: primitives and arrays of
 * primitives. Functions, DOM nodes and nested objects are dropped.
 */
export const isShareableValue = value => {
  if (isPrimitive(value)) return true;
  return Array.isArray(value) && value.every(isPrimitive);
};

/** Props that differ from their defaults and can be shared. */
export const serializePresetProps = (props = {}, defaultProps = {}) => {
  const result = {};

  for (const [name, value] of Object.entries(props)) {
    if (UNSAFE_KEYS.has(name) || !Object.hasOwn(defaultProps, name)) continue;
    if (value === undefined || value === null || !isShareableValue(value)) continue;
    if (JSON.stringify(value) === JSON.stringify(defaultProps[name])) continue;
    result[name] = value;
  }

  return result;
};

export function encodePreset(props) {
  if (!props || typeof props !== 'object') return '';
  const json = JSON.stringify(props);
  if (!json || json.length > MAX_JSON_LENGTH) return '';
  try {
    return toBase64Url(json);
  } catch {
    return '';
  }
}

export function decodePreset(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const parsed = JSON.parse(fromBase64Url(value));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

const coerceNumber = (value, fallback) => {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Validates decoded preset values against the demo's declared defaults.
 * Unknown keys and mismatched types fall back to the default.
 */
export const normalizePresetProps = (props, defaultProps = {}) => {
  if (!props || typeof props !== 'object' || Array.isArray(props)) return {};

  const updates = {};

  for (const [name, value] of Object.entries(props).slice(0, 80)) {
    if (UNSAFE_KEYS.has(name) || !Object.hasOwn(defaultProps, name)) continue;
    const fallback = defaultProps[name];

    if (typeof fallback === 'number') {
      const number = coerceNumber(value, null);
      if (number !== null) updates[name] = number;
      continue;
    }

    if (typeof fallback === 'boolean') {
      if (typeof value === 'boolean') updates[name] = value;
      else if (value === 'true' || value === 'false') updates[name] = value === 'true';
      continue;
    }

    if (typeof fallback === 'string') {
      if (isPrimitive(value)) updates[name] = String(value).slice(0, 500);
      continue;
    }

    if (Array.isArray(fallback) && Array.isArray(value) && value.every(isPrimitive)) {
      updates[name] = value.slice(0, 50);
    }
  }

  return updates;
};

/** Reads `?preset=` from a search string. Returns null when absent or invalid. */
export function readPresetFromSearch(search, defaultProps = {}) {
  if (!search) return null;
  const raw = new URLSearchParams(search).get('preset');
  if (!raw) return null;
  const decoded = decodePreset(raw);
  if (!decoded) return null;
  const normalized = normalizePresetProps(decoded, defaultProps);
  return Object.keys(normalized).length ? normalized : null;
}

/**
 * Builds a link that reproduces the current configuration. Other query
 * parameters are kept; per-prop parameters are folded into `preset`.
 */
export function buildPresetUrl({ origin = '', pathname = '/', search = '', props = {}, defaultProps = {} }) {
  const params = new URLSearchParams(search);
  const changed = serializePresetProps(props, defaultProps);
  const hasChanges = Object.keys(changed).length > 0;
  const encoded = hasChanges ? encodePreset(changed) : '';

  if (hasChanges && encoded) {
    for (const name of Object.keys(defaultProps)) params.delete(name);
    params.set('preset', encoded);
  } else if (!hasChanges) {
    for (const name of Object.keys(defaultProps)) params.delete(name);
    params.delete('preset');
  }

  const query = params.toString();
  return `${origin}${pathname}${query ? `?${query}` : ''}`;
}

export const storageKeyFor = pathname => `${STORAGE_PREFIX}${pathname}`;

export function readStoredProps(pathname, defaultProps = {}) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKeyFor(pathname));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const normalized = normalizePresetProps(parsed, defaultProps);
    return Object.keys(normalized).length ? normalized : null;
  } catch {
    return null;
  }
}

export function writeStoredProps(pathname, props, defaultProps = {}) {
  if (typeof window === 'undefined') return false;
  try {
    const changed = serializePresetProps(props, defaultProps);
    if (Object.keys(changed).length === 0) window.localStorage.removeItem(storageKeyFor(pathname));
    else window.localStorage.setItem(storageKeyFor(pathname), JSON.stringify(changed));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredProps(pathname) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.removeItem(storageKeyFor(pathname));
    return true;
  } catch {
    return false;
  }
}

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const round2 = value => Math.round(value * 100) / 100;

/**
 * A single plausible replacement for a prop value. Only types the playground
 * can safely vary are touched: numbers are jittered around their default,
 * booleans flip, and colours move to another accent from the same palette.
 * Free-form strings and arrays are left alone so labels and copy survive.
 */
export function randomPropValue(defaultValue) {
  if (typeof defaultValue === 'boolean') {
    return !defaultValue;
  }

  if (typeof defaultValue === 'number' && Number.isFinite(defaultValue)) {
    if (defaultValue === 0) return Number.isInteger(defaultValue) ? randomInt(0, 3) : round2(Math.random());
    const magnitude = Math.abs(defaultValue);
    const min = defaultValue > 0 ? Math.max(0, defaultValue * 0.4) : defaultValue * 1.6;
    const max = defaultValue > 0 ? defaultValue * 1.8 : Math.min(0, defaultValue * 0.4);
    if (Number.isInteger(defaultValue)) {
      const value = Math.round(min + Math.random() * Math.max(0, max - min));
      return value === defaultValue ? value + 1 : Math.max(0, value);
    }
    const value = round2(min + Math.random() * Math.max(0, max - min));
    return value === defaultValue ? round2(defaultValue + magnitude * 0.25 || 1) : value;
  }

  if (isHexColor(defaultValue)) {
    return COLOR_POOL[randomInt(0, COLOR_POOL.length - 1)];
  }

  return undefined;
}

/** Returns the props to change; unchanged and unsupported values are omitted. */
export function randomizeProps(props = {}, defaultProps = {}) {
  const updates = {};

  for (const [name, defaultValue] of Object.entries(defaultProps)) {
    const value = randomPropValue(defaultValue);
    if (value === undefined || value === props[name]) continue;
    updates[name] = value;
  }

  return updates;
}
