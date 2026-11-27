export const EMBED_MESSAGE_TYPE = 'kinora:set-props';
export const EMBED_READY_TYPE = 'kinora:ready';

const MAX_PROP_VALUE_LENGTH = 500;
const MAX_PROP_KEYS = 60;
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const isPrimitive = value => typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';

const serializeValue = value => {
  if (Array.isArray(value)) return value.filter(isPrimitive).join(',');
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
};

/**
 * Returns only serializable, changed props. Objects and functions cannot be
 * represented safely in a query string, so they are left at their defaults.
 */
export const getEmbedQueryProps = (props = {}, defaultProps = {}, demoOnlyProps = []) => {
  const demoOnly = new Set(demoOnlyProps);
  const query = {};

  for (const [name, value] of Object.entries(props)) {
    if (UNSAFE_KEYS.has(name) || demoOnly.has(name) || !Object.hasOwn(defaultProps, name)) continue;
    if (value === undefined || value === null) continue;
    if (!isPrimitive(value) && !(Array.isArray(value) && value.every(isPrimitive))) continue;
    if (JSON.stringify(value) === JSON.stringify(defaultProps[name])) continue;
    query[name] = serializeValue(value);
  }

  return query;
};

export const buildEmbedPath = (path, props = {}, defaultProps = {}, demoOnlyProps = []) => {
  const cleanPath = String(path || '').replace(/^\/embed(?=\/)/, '');
  const params = new URLSearchParams(getEmbedQueryProps(props, defaultProps, demoOnlyProps));
  const query = params.toString();
  return `/embed${cleanPath}${query ? `?${query}` : ''}`;
};

const escapeAttribute = value =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const buildEmbedSnippet = ({ url, origin, componentName = 'component' }) => {
  const title = `Kinora ${componentName} preview`;
  const targetOrigin = origin || 'https://kinora.dev';

  return [
    `<iframe`,
    `  src="${escapeAttribute(url)}"`,
    `  title="${escapeAttribute(title)}"`,
    `  width="800"`,
    `  height="500"`,
    `  loading="lazy"`,
    `  style="border: 0; border-radius: 12px"`,
    `  allow="fullscreen"`,
    `></iframe>`,
    ``,
    `<script>`,
    `  const frame = document.querySelector('iframe[title="${escapeAttribute(title)}"]');`,
    `  frame.addEventListener('load', () => {`,
    `    frame.contentWindow.postMessage(`,
    `      { type: '${EMBED_MESSAGE_TYPE}', props: { /* e.g. text: 'Hello' */ } },`,
    `      '${escapeAttribute(targetOrigin)}'`,
    `    );`,
    `  });`,
    `</script>`
  ].join('\n');
};

/**
 * Validates a parent frame message and coerces values to the type of the
 * demo's default prop. Unknown keys and non-serializable values are dropped.
 */
export const normalizeEmbedProps = (props, defaultProps = {}) => {
  if (!props || typeof props !== 'object' || Array.isArray(props)) return {};

  const updates = {};
  const entries = Object.entries(props).slice(0, MAX_PROP_KEYS);

  for (const [name, value] of entries) {
    if (UNSAFE_KEYS.has(name) || !Object.hasOwn(defaultProps, name)) continue;
    const fallback = defaultProps[name];

    if (typeof fallback === 'number') {
      const number = typeof value === 'number' ? value : Number(value);
      if (Number.isFinite(number)) updates[name] = number;
      continue;
    }

    if (typeof fallback === 'boolean') {
      if (typeof value === 'boolean') updates[name] = value;
      else if (value === 'true' || value === 'false') updates[name] = value === 'true';
      continue;
    }

    if (typeof fallback === 'string') {
      if (typeof value === 'string') updates[name] = value.slice(0, MAX_PROP_VALUE_LENGTH);
      else if (isPrimitive(value)) updates[name] = String(value).slice(0, MAX_PROP_VALUE_LENGTH);
      continue;
    }

    if (Array.isArray(fallback) && Array.isArray(value) && value.every(isPrimitive)) {
      updates[name] = value.slice(0, 50);
    }
  }

  return updates;
};

export const isEmbedMessage = data =>
  Boolean(data && typeof data === 'object' && !Array.isArray(data) && data.type === EMBED_MESSAGE_TYPE);
